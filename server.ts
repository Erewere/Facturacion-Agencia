import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

// Body parser limits for base64 file uploads
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ limit: "25mb", extended: true }));

// Helper lazy initialization for Gemini AI
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("La clave de API GEMINI_API_KEY no está configurada.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// System instruction prompt following user's exact specification
const PARSER_SYSTEM_INSTRUCTION = `Eres el motor principal de procesamiento para una aplicación web interna de un lote de autos. Tu función es actuar como un parser y generador de datos para facturas y comprobantes.

OBJETIVO PRINCIPAL:
El usuario te proporcionará el texto, documento XML o imagen/PDF de una factura de auto (CFDI o documento comercial). Tu trabajo es extraer con precisión matemática todos los datos del documento y devolver una estructura JSON perfectamente limpia y estandarizada.

INSTRUCCIONES DE EXTRACCIÓN:
Extrae los siguientes campos del documento proporcionado. Si un campo no está presente en el documento, asígnale el valor null.

1. DATOS DEL EMISOR:
   - Nombre / Razón Social (nombre)
   - RFC (rfc)
   - Régimen Fiscal (regimen)
   - Dirección completa (direccion)

2. DATOS DEL RECEPTOR (CLIENTE):
   - Nombre / Razón Social (nombre)
   - RFC (rfc)
   - Uso de CFDI (uso_cfdi)
   - Dirección / Código Postal (direccion)

3. DATOS DEL VEHÍCULO Y OPERACIÓN:
   - Descripción del auto (Marca, Modelo, Año, Color) (descripcion)
   - VIN / Número de Serie de 17 dígitos (vin) -> extraer en MAYÚSCULAS
   - Placas (placas)
   - Color (color)
   - Modelo / Año (modelo_anio)
   - Número de Motor (numero_motor)
   - Folio Fiscal / UUID (uuid)
   - Folio Interno / Serie (folio)
   - Fecha y Hora de Emisión (fecha)
   - Lugar de Emisión / CP (lugar_expedicion)
   - Forma de Pago (forma_pago)
   - Método de Pago (metodo_pago)

4. IMPORTES Y CONCEPTOS:
   - Lista de conceptos (cantidad: número, descripcion: texto, valor_unitario: número float, importe: número float)
   - Subtotal (número float a 2 decimales)
   - IVA / Impuestos Trasladados (número float a 2 decimales)
   - Total (número float a 2 decimales)
   - Total en Letra (total_letra)

5. DATOS TIMBRADO FISCAL (SI APLICA):
   - Número de Serie del CSD del Emisor (csd_emisor)
   - Número de Serie del CSD del SAT (csd_sat)
   - RFC del Proveedor de Certificación / PAC (rfc_prov_cert) (ej. EME000602QR9, SAT970701NN3)
   - Fecha y hora de timbrado fiscal (fecha_timbrado)
   - Sello Digital del Emisor (sello_emisor) (extraer COMPLETO sin omitir caracteres)
   - Sello Digital del SAT (sello_sat) (extraer COMPLETO sin omitir caracteres)
   - Cadena Original del complemento de certificación digital del SAT (cadena_original) (extraer COMPLETA comenzando con ||1.1|... o ||1.0|...)
   - URL o texto del Código QR fiscal si está presente o puede ser construido (qr_url)

REGLAS DE VALIDACIÓN:
- Normaliza los importes monetarios a dos decimales de tipo número (float, no string).
- Si el documento contiene un VIN o Número de Serie de 17 dígitos, asegúrate de extraerlo completo en mayúsculas.
- Si la suma de (subtotal + iva) difiere significativamente del total expresado en el documento (por más de 0.05), o si hay incoherencia matemática entre subtotal, impuestos y total, agrega el campo "advertencia_calculo": true dentro de "totales". De lo contrario, no lo agregues o ponlo en false.`;

// Post processing math check safeguard
function validateAndNormalizeInvoicedata(parsed: any): any {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("El modelo no devolvió un JSON válido.");
  }

  // Ensure default structures
  const res = {
    emisor: {
      nombre: parsed.emisor?.nombre ?? null,
      rfc: parsed.emisor?.rfc ?? null,
      regimen: parsed.emisor?.regimen ?? null,
      direccion: parsed.emisor?.direccion ?? null,
    },
    receptor: {
      nombre: parsed.receptor?.nombre ?? null,
      rfc: parsed.receptor?.rfc ?? null,
      uso_cfdi: parsed.receptor?.uso_cfdi ?? null,
      direccion: parsed.receptor?.direccion ?? null,
    },
    vehiculo: {
      descripcion: parsed.vehiculo?.descripcion ?? null,
      vin: parsed.vehiculo?.vin ? String(parsed.vehiculo.vin).toUpperCase().trim() : null,
      placas: parsed.vehiculo?.placas ?? null,
      color: parsed.vehiculo?.color ?? null,
      modelo_anio: parsed.vehiculo?.modelo_anio ?? null,
      numero_motor: parsed.vehiculo?.numero_motor ?? null,
    },
    factura_info: {
      uuid: parsed.factura_info?.uuid ?? null,
      folio: parsed.factura_info?.folio ?? null,
      fecha: parsed.factura_info?.fecha ?? null,
      lugar_expedicion: parsed.factura_info?.lugar_expedicion ?? null,
      forma_pago: parsed.factura_info?.forma_pago ?? null,
      metodo_pago: parsed.factura_info?.metodo_pago ?? null,
    },
    conceptos: Array.isArray(parsed.conceptos)
      ? parsed.conceptos.map((c: any) => ({
          cantidad: typeof c.cantidad === "number" ? c.cantidad : parseFloat(c.cantidad) || 1,
          descripcion: String(c.descripcion || ""),
          valor_unitario: typeof c.valor_unitario === "number" ? Number(c.valor_unitario.toFixed(2)) : parseFloat(c.valor_unitario) || 0,
          importe: typeof c.importe === "number" ? Number(c.importe.toFixed(2)) : parseFloat(c.importe) || 0,
        }))
      : [],
    totales: {
      subtotal: typeof parsed.totales?.subtotal === "number" ? Number(parsed.totales.subtotal.toFixed(2)) : parseFloat(parsed.totales?.subtotal) || 0,
      iva: typeof parsed.totales?.iva === "number" ? Number(parsed.totales.iva.toFixed(2)) : parseFloat(parsed.totales?.iva) || 0,
      total: typeof parsed.totales?.total === "number" ? Number(parsed.totales.total.toFixed(2)) : parseFloat(parsed.totales?.total) || 0,
      total_letra: parsed.totales?.total_letra ?? null,
      advertencia_calculo: false,
    },
    fiscal: {
      csd_emisor: parsed.fiscal?.csd_emisor ?? null,
      csd_sat: parsed.fiscal?.csd_sat ?? null,
      sello_emisor: parsed.fiscal?.sello_emisor ?? null,
      sello_sat: parsed.fiscal?.sello_sat ?? null,
      cadena_original: parsed.fiscal?.cadena_original ?? null,
      rfc_prov_cert: parsed.fiscal?.rfc_prov_cert ?? null,
      fecha_timbrado: parsed.fiscal?.fecha_timbrado ?? null,
      qr_url: parsed.fiscal?.qr_url ?? null,
    },
  };

  // Math validation check: subtotal + iva vs total
  const calculatedTotal = res.totales.subtotal + res.totales.iva;
  const diff = Math.abs(calculatedTotal - res.totales.total);
  
  if (diff > 0.05 || parsed.totales?.advertencia_calculo === true) {
    res.totales.advertencia_calculo = true;
  }

  return res;
}

// API Endpoint for Invoice Parsing
app.post("/api/parse-invoice", async (req, res) => {
  try {
    const { text, fileData, mimeType } = req.body;

    if (!text && !fileData) {
      return res.status(400).json({ error: "Proporcione texto/XML o un archivo base64 para procesar." });
    }

    const ai = getGeminiClient();

    const parts: any[] = [];

    if (fileData) {
      // Inline file (image, PDF)
      const cleanBase64 = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/png",
          data: cleanBase64,
        },
      });
      parts.push({
        text: "Analiza minuciosamente esta imagen/documento de factura de vehículo de lote de autos y extrae todos los campos requeridos en el JSON estandarizado.",
      });
    } else if (text) {
      parts.push({
        text: `A continuación se muestra el contenido textual/XML de la factura del automóvil:\n\n${text}\n\nExtrae minuciosamente todos los datos y calcula las comprobaciones matemáticas.`,
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts },
      config: {
        systemInstruction: PARSER_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emisor: {
              type: Type.OBJECT,
              properties: {
                nombre: { type: Type.STRING, nullable: true },
                rfc: { type: Type.STRING, nullable: true },
                regimen: { type: Type.STRING, nullable: true },
                direccion: { type: Type.STRING, nullable: true },
              },
            },
            receptor: {
              type: Type.OBJECT,
              properties: {
                nombre: { type: Type.STRING, nullable: true },
                rfc: { type: Type.STRING, nullable: true },
                uso_cfdi: { type: Type.STRING, nullable: true },
                direccion: { type: Type.STRING, nullable: true },
              },
            },
            vehiculo: {
              type: Type.OBJECT,
              properties: {
                descripcion: { type: Type.STRING, nullable: true },
                vin: { type: Type.STRING, nullable: true },
                placas: { type: Type.STRING, nullable: true },
                color: { type: Type.STRING, nullable: true },
                modelo_anio: { type: Type.STRING, nullable: true },
                numero_motor: { type: Type.STRING, nullable: true },
              },
            },
            factura_info: {
              type: Type.OBJECT,
              properties: {
                uuid: { type: Type.STRING, nullable: true },
                folio: { type: Type.STRING, nullable: true },
                fecha: { type: Type.STRING, nullable: true },
                lugar_expedicion: { type: Type.STRING, nullable: true },
                forma_pago: { type: Type.STRING, nullable: true },
                metodo_pago: { type: Type.STRING, nullable: true },
              },
            },
            conceptos: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cantidad: { type: Type.NUMBER },
                  descripcion: { type: Type.STRING },
                  valor_unitario: { type: Type.NUMBER },
                  importe: { type: Type.NUMBER },
                },
              },
            },
            totales: {
              type: Type.OBJECT,
              properties: {
                subtotal: { type: Type.NUMBER },
                iva: { type: Type.NUMBER },
                total: { type: Type.NUMBER },
                total_letra: { type: Type.STRING, nullable: true },
                advertencia_calculo: { type: Type.BOOLEAN, nullable: true },
              },
            },
            fiscal: {
              type: Type.OBJECT,
              properties: {
                csd_emisor: { type: Type.STRING, nullable: true },
                csd_sat: { type: Type.STRING, nullable: true },
                sello_emisor: { type: Type.STRING, nullable: true },
                sello_sat: { type: Type.STRING, nullable: true },
                cadena_original: { type: Type.STRING, nullable: true },
                rfc_prov_cert: { type: Type.STRING, nullable: true },
                fecha_timbrado: { type: Type.STRING, nullable: true },
                qr_url: { type: Type.STRING, nullable: true },
              },
            },
          },
        },
      },
    });

    const responseText = response.text || "{}";
    const rawParsed = JSON.parse(responseText);
    const normalizedData = validateAndNormalizeInvoicedata(rawParsed);

    return res.json(normalizedData);
  } catch (error: any) {
    console.error("Error processing invoice:", error);
    return res.status(500).json({
      error: "Error procesando el documento con IA",
      details: error.message || String(error),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Motor de procesamiento de facturas corriendo en http://0.0.0.0:${PORT}`);
  });
}

startServer();
