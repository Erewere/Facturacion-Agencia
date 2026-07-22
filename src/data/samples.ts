import { InvoiceData } from '../types';

export interface SampleInvoice {
  id: string;
  title: string;
  type: 'cfdi_xml' | 'text' | 'image_sim';
  description: string;
  rawContent: string;
  expectedData: InvoiceData;
}

export const SAMPLE_INVOICES: SampleInvoice[] = [
  {
    id: 'sample-nissan-versa',
    title: 'CFDI 4.0 - Nissan Versa Sense 2022',
    type: 'cfdi_xml',
    description: 'Factura CFDI timbrada por agencia con VIN de 17 caracteres y cálculo exacto.',
    rawContent: `<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4" Version="4.0" Serie="AUT" Folio="84920" Fecha="2024-03-15T11:24:00" Sello="d3X9kL...==" FormaPago="03" SubTotal="232758.62" Moneda="MXN" Total="270000.00" TipoDeComprobante="I" MetodoPago="PUE" LugarExpedicion="64000" NoCertificado="00001000000501234567">
  <cfdi:Emisor Rfc="LUA18041289A" Nombre="LOTE DE AUTOS SAN PEDRO S.A. DE C.V." RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="ROGM850612HT2" Nombre="MARIO RODRIGUEZ GUTIERREZ" UsoCFDI="G03" DomicilioFiscalReceptor="64000" RegimenFiscalReceptor="605"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="25101503" NoIdentificacion="NISSAN2022" Cantidad="1.00" ClaveUnidad="E48" Unidad="Vehículo" Descripcion="AUTOMOVIL USADO NISSAN VERSA SENSE TM 2022 COLOR AZUL COBALTO PLACAS SKJ-884-A MOTOR HR16129482 VIN: 3N1AB8CV4NY128492" ValorUnitario="232758.62" Importe="232758.62">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="232758.62" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="37241.38"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="37241.38">
    <cfdi:Traslados>
      <cfdi:Traslado Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="37241.38"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" Version="1.1" UUID="4A8B9C1D-8E2F-491A-B3C5-1234567890AB" FechaTimbrado="2024-03-15T11:25:12" NoCertificadoSAT="00001000000509876543" SelloSAT="mKw9P..." SelloCFD="d3X9kL..." CadenaOriginal="||1.1|4A8B9C1D-8E2F-491A-B3C5-1234567890AB|2024-03-15T11:25:12|...||"/>
  </cfdi:Complemento>
</cfdi:Comprobante>`,
    expectedData: {
      emisor: {
        nombre: "LOTE DE AUTOS SAN PEDRO S.A. DE C.V.",
        rfc: "LUA18041289A",
        regimen: "601 - General de Ley Personas Morales",
        direccion: "Av. Vasconcelos 1400, San Pedro Garza García, N.L. C.P. 64000"
      },
      receptor: {
        nombre: "MARIO RODRIGUEZ GUTIERREZ",
        rfc: "ROGM850612HT2",
        uso_cfdi: "G03 - Gastos en general",
        direccion: "C. Hidalgo 402, Monterrey, N.L. C.P. 64000"
      },
      vehiculo: {
        descripcion: "NISSAN VERSA SENSE TM",
        vin: "3N1AB8CV4NY128492",
        placas: "SKJ-884-A",
        color: "AZUL COBALTO",
        modelo_anio: "2022",
        numero_motor: "HR16129482"
      },
      factura_info: {
        uuid: "4A8B9C1D-8E2F-491A-B3C5-1234567890AB",
        folio: "AUT-84920",
        fecha: "2024-03-15 11:24:00",
        lugar_expedicion: "64000",
        forma_pago: "03 - Transferencia electrónica",
        metodo_pago: "PUE - Pago en una sola exhibición"
      },
      conceptos: [
        {
          cantidad: 1,
          descripcion: "AUTOMOVIL USADO NISSAN VERSA SENSE TM 2022 COLOR AZUL COBALTO PLACAS SKJ-884-A MOTOR HR16129482 VIN: 3N1AB8CV4NY128492",
          valor_unitario: 232758.62,
          importe: 232758.62
        }
      ],
      totales: {
        subtotal: 232758.62,
        iva: 37241.38,
        total: 270000.00,
        total_letra: "DOSCIENTOS SETENTA MIL PESOS 00/100 M.N.",
        advertencia_calculo: false
      },
      fiscal: {
        csd_emisor: "00001000000501234567",
        csd_sat: "00001000000700047508",
        rfc_prov_cert: "EME000602QR9",
        fecha_timbrado: "2024-03-15T11:25:12",
        sello_emisor: "Wxhw7Xv+888r14pLjNtVQM26q4qWSo+WzIUQF0jnbOnPuEQTKVPQFU7dh1K9xDGu2KqYqmoD57kA/09HHnIqlY4e0PLBSDKptd7Y+bqQAlZefS38xWHg6OFH2oXKnnJD24MOtKeznkOUWPgncZhbZAQITHlxr1O87i7jlnPsbSziNuvg/hDZTmgfftf8Os5ebn19zJnTptrQn1F/BZjgvfBgePZC0e81pGYkjHtJz9HQWXYg/YKWStlmDa8PYMA07kSxA/z2Jxgsu5aYIREsIXNe4Lzznkvm4pjpDAkZLj9qPn7LeOneupyKA3VhdgRKNmdc3TEpj65tO6Qr8I+ZQg==",
        sello_sat: "IweKNk+nup77xzgX4pkFEAJFCr5vSD2zsbletdACg0alR/2KgjBP8SIWljPge2sAlA4ZMFvxZbrSu9Y1a/xmEPxeJY1ChuuQ1hjE/228GWGmBhVM/kp5DTgb/NgKF31ih7NtlFptGwv0XAtyy4bmyif5PjDCYPBlzu4PB2vVjYylfLjI2CyFv1rMotVUSCfeFMwpdL+IDRClwAO/ajqVY8e0j+KpQ5ceEUVuPo914//JKuEXSc6baINBI1cYCXUhhpNAC8AkUphqTFSzrCaAa8eciLABXI59V5I+PjDnvAJy1ZMqDatE8MhZbS1e6VmgdMpvtGFdnIP5r40oPXcdMg==",
        cadena_original: "||1.1|4A8B9C1D-8E2F-491A-B3C5-1234567890AB|2024-03-15T11:25:12|EME000602QR9|Wxhw7Xv+888r14pLjNtVQM26q4qWSo+WzIUQF0jnbOnPuEQTKVPQFU7dh1K9xDGu2KqYqmoD57kA/09HHnIqlY4e0PLBSDKptd7Y+bqQAlZefS38xWHg6OFH2oXKnnJD24MOtKeznkOUWPgncZhbZAQITHlxr1O87i7jlnPsbSziNuvg/hDZTmgfftf8Os5ebn19zJnTptrQn1F/BZjgvfBgePZC0e81pGYkjHtJz9HQWXYg/YKWStlmDa8PYMA07kSxA/z2Jxgsu5aYIREsIXNe4Lzznkvm4pjpDAkZLj9qPn7LeOneupyKA3VhdgRKNmdc3TEpj65tO6Qr8I+ZQg==|00001000000700047508||"
      }
    }
  },
  {
    id: 'sample-mustang-error',
    title: 'Comprobante Comercial - Ford Mustang 2021 (Incoherencia Cálculo)',
    type: 'text',
    description: 'Documento comercial con incoherencia en totales para activar advertencia_calculo: true.',
    rawContent: `LOTE DE AUTOS "MOTOR SPORT DEL NORTE"
RFC: MSN120901KP8
Régimen: 612 Personas Físicas con Actividades Empresariales
Dirección: Blv. Bernardo Quintana 220, Querétaro, Qro. C.P. 76000

COMPROBANTE DE VENTA / FACTURA INTERNA
Folio: MS-2024-901
Fecha: 10 de Mayo de 2024 - 16:30 hrs

RECEPTOR / CLIENTE:
Nombre: CARLOS ALBERTO MENDOZA VAZQUEZ
RFC: MEVC900115R33
Uso CFDI: P01 Por definir
Dirección: Av. Constituyentes 88, Querétaro, Qro. C.P. 76050

DATOS DEL VEHICULO:
Auto: FORD MUSTANG GT V8 5.0L
Año Modelo: 2021
Color: ROJO RACING
Placas: UKJ-992-B
Serie / VIN: 1FA6P8CF5M5109823
No. Motor: MGT509812A

CONCEPTO:
1.00 - FORD MUSTANG GT V8 2021 USADO EN EXCELENTES CONDICIONES
Valor Unitario: $500,000.00
Importe: $500,000.00

SUBTOTAL: $500,000.00
IVA (16%): $80,000.00
TOTAL DECLARADO EN RECIBO: $610,000.00  (¡Atención: $500,000 + $80,000 debería ser $580,000!)
Total en Letra: SEISCIENTOS DIEZ MIL PESOS 00/100 M.N.

Forma de Pago: 01 Efectivo / Transferencia
Método de Pago: PUE`,
    expectedData: {
      emisor: {
        nombre: "MOTOR SPORT DEL NORTE",
        rfc: "MSN120901KP8",
        regimen: "612 - Personas Físicas con Actividades Empresariales",
        direccion: "Blv. Bernardo Quintana 220, Querétaro, Qro. C.P. 76000"
      },
      receptor: {
        nombre: "CARLOS ALBERTO MENDOZA VAZQUEZ",
        rfc: "MEVC900115R33",
        uso_cfdi: "P01 - Por definir",
        direccion: "Av. Constituyentes 88, Querétaro, Qro. C.P. 76050"
      },
      vehiculo: {
        descripcion: "FORD MUSTANG GT V8 5.0L",
        vin: "1FA6P8CF5M5109823",
        placas: "UKJ-992-B",
        color: "ROJO RACING",
        modelo_anio: "2021",
        numero_motor: "MGT509812A"
      },
      factura_info: {
        uuid: null,
        folio: "MS-2024-901",
        fecha: "2024-05-10 16:30:00",
        lugar_expedicion: "76000",
        forma_pago: "01 - Efectivo / Transferencia",
        metodo_pago: "PUE - Pago en una sola exhibición"
      },
      conceptos: [
        {
          cantidad: 1,
          descripcion: "FORD MUSTANG GT V8 2021 USADO EN EXCELENTES CONDICIONES",
          valor_unitario: 500000.00,
          importe: 500000.00
        }
      ],
      totales: {
        subtotal: 500000.00,
        iva: 80000.00,
        total: 610000.00,
        total_letra: "SEISCIENTOS DIEZ MIL PESOS 00/100 M.N.",
        advertencia_calculo: true
      },
      fiscal: {
        csd_emisor: null,
        csd_sat: null,
        sello_emisor: null,
        sello_sat: null,
        cadena_original: null
      }
    }
  },
  {
    id: 'sample-rav4',
    title: 'Factura de Agencia - Toyota RAV4 XLE 2023',
    type: 'cfdi_xml',
    description: 'Factura original de agencia distribuidora de vehículos con timbrado fiscal completo.',
    rawContent: `EFECTIVO Y BANCOS / COMPROBANTE FISCAL DIGITAL
DISTRIBUIDORA TOYOTA GUADALAJARA S.A. DE C.V.
RFC: DTG980115AA2
Régimen Fiscal: 601 General de Ley Personas Morales
Lugar de Expedición: 44100 Guadalajara, Jal.

FOLIO FISCAL (UUID): E8C9102A-3B4C-5D6E-7F8A-901234567890
SERIE/FOLIO: TOY-45911
FECHA DE EMISIÓN: 2023-11-20T14:10:05

DATOS DEL CLIENTE:
RAZON SOCIAL: GRUPO EMPRESARIAL ZAPOPAN S.A. DE C.V.
RFC: GEZ100320981
USO CFDI: I06 Comunicaciones telefónicas / G03
CP RECEPTOR: 45070

UNIDAD Y DETALLE:
Cantidad: 1.00
Descripción: VEHÍCULO TOYOTA RAV4 XLE AWD 2023 COLOR BLANCO PERLA.
VIN: 2T3C1RFV5PW109482
PLACAS: JNZ-4410
MOTOR: A25A198234

VALOR UNITARIO: $431,034.48
SUBTOTAL: $431,034.48
IVA 16%: $68,965.52
TOTAL: $500,000.00
TOTAL EN LETRA: QUINIENTOS MIL PESOS 00/100 M.N.
FORMA DE PAGO: 03 Transferencia
METODO DE PAGO: PUE

TIMBRE FISCAL DIGITAL:
No. CSD Emisor: 00001000000511223344
No. CSD SAT: 00001000000599887766
Sello Emisor: Xx99AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz012345==
Sello SAT: Zz99YyXxWwVvUuTtSsRrQqPpOoNnMmLlKkJjIiHhGgFfEeDdCcBbAa987654==
Cadena Original: ||1.1|E8C9102A-3B4C-5D6E-7F8A-901234567890|2023-11-20T14:10:05|DTG980115AA2|500000.00||`,
    expectedData: {
      emisor: {
        nombre: "DISTRIBUIDORA TOYOTA GUADALAJARA S.A. DE C.V.",
        rfc: "DTG980115AA2",
        regimen: "601 - General de Ley Personas Morales",
        direccion: "Av. Vallarta 3200, Guadalajara, Jal. C.P. 44100"
      },
      receptor: {
        nombre: "GRUPO EMPRESARIAL ZAPOPAN S.A. DE C.V.",
        rfc: "GEZ100320981",
        uso_cfdi: "G03 - Gastos en general",
        direccion: "Zapopan, Jal. C.P. 45070"
      },
      vehiculo: {
        descripcion: "TOYOTA RAV4 XLE AWD",
        vin: "2T3C1RFV5PW109482",
        placas: "JNZ-4410",
        color: "BLANCO PERLA",
        modelo_anio: "2023",
        numero_motor: "A25A198234"
      },
      factura_info: {
        uuid: "E8C9102A-3B4C-5D6E-7F8A-901234567890",
        folio: "TOY-45911",
        fecha: "2023-11-20 14:10:05",
        lugar_expedicion: "44100",
        forma_pago: "03 - Transferencia electrónica",
        metodo_pago: "PUE - Pago en una sola exhibición"
      },
      conceptos: [
        {
          cantidad: 1,
          descripcion: "VEHÍCULO TOYOTA RAV4 XLE AWD 2023 COLOR BLANCO PERLA",
          valor_unitario: 431034.48,
          importe: 431034.48
        }
      ],
      totales: {
        subtotal: 431034.48,
        iva: 68965.52,
        total: 500000.00,
        total_letra: "QUINIENTOS MIL PESOS 00/100 M.N.",
        advertencia_calculo: false
      },
      fiscal: {
        csd_emisor: "00001000000511223344",
        csd_sat: "00001000000599887766",
        sello_emisor: "Xx99AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz012345==",
        sello_sat: "Zz99YyXxWwVvUuTtSsRrQqPpOoNnMmLlKkJjIiHhGgFfEeDdCcBbAa987654==",
        cadena_original: "||1.1|E8C9102A-3B4C-5D6E-7F8A-901234567890|2023-11-20T14:10:05|DTG980115AA2|500000.00||"
      }
    }
  },
  {
    id: 'sample-silverado',
    title: 'Factura Comercial - Chevrolet Silverado 2020',
    type: 'text',
    description: 'Factura endosada para pick-up de lote de autos multimarcas.',
    rawContent: `AUTOS MULTIMARCAS DEL VALLE
EMISOR: AUTOS Y CAMIONES DEL VALLE S.A. DE C.V.
RFC: ACV1508229L1
REGIMEN FISCAL: 601
LUGAR EXPEDICION: 03100 CDMX

RECEPTOR:
NOMBRE: INMOBILIARIA Y CONSTRUCTORA DEL SUR S.A. DE C.V.
RFC: ICS0904118T4
USO CFDI: G03

DATOS DE LA UNIDAD:
CAMIONETA PICKUP CHEVROLET SILVERADO 2500 CABINA REGULAR 4X2
AÑO: 2020
COLOR: GRIS PLATA
VIN: 3GCUKREC4LG192837
PLACAS: L98-BXC
MOTOR: V8-53L90182

CONCEPTOS:
Cant: 1 | Desc: CHEVROLET SILVERADO 2500 2020 GRIS PLATA | ValUnit: $344,827.59 | Importe: $344,827.59

Subtotal: 344827.59
IVA (16%): 55172.41
Total: 400000.00
Total en letra: CUATROCIENTOS MIL PESOS 00/100 M.N.

Forma pago: 03 Transferencia
Metodo pago: PUE
UUID: C1F2E3D4-A5B6-7C8D-9E0F-1234567890AB`,
    expectedData: {
      emisor: {
        nombre: "AUTOS Y CAMIONES DEL VALLE S.A. DE C.V.",
        rfc: "ACV1508229L1",
        regimen: "601 - General de Ley Personas Morales",
        direccion: "Ciudad de México C.P. 03100"
      },
      receptor: {
        nombre: "INMOBILIARIA Y CONSTRUCTORA DEL SUR S.A. DE C.V.",
        rfc: "ICS0904118T4",
        uso_cfdi: "G03 - Gastos en general",
        direccion: "CDMX C.P. 03100"
      },
      vehiculo: {
        descripcion: "CHEVROLET SILVERADO 2500 CABINA REGULAR 4X2",
        vin: "3GCUKREC4LG192837",
        placas: "L98-BXC",
        color: "GRIS PLATA",
        modelo_anio: "2020",
        numero_motor: "V8-53L90182"
      },
      factura_info: {
        uuid: "C1F2E3D4-A5B6-7C8D-9E0F-1234567890AB",
        folio: "F-3901",
        fecha: "2024-01-18 10:00:00",
        lugar_expedicion: "03100",
        forma_pago: "03 - Transferencia electrónica",
        metodo_pago: "PUE - Pago en una sola exhibición"
      },
      conceptos: [
        {
          cantidad: 1,
          descripcion: "CHEVROLET SILVERADO 2500 2020 GRIS PLATA",
          valor_unitario: 344827.59,
          importe: 344827.59
        }
      ],
      totales: {
        subtotal: 344827.59,
        iva: 55172.41,
        total: 400000.00,
        total_letra: "CUATROCIENTOS MIL PESOS 00/100 M.N.",
        advertencia_calculo: false
      },
      fiscal: {
        csd_emisor: null,
        csd_sat: null,
        sello_emisor: null,
        sello_sat: null,
        cadena_original: null
      }
    }
  }
];
