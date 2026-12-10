# CREA HDX · Análisis de gestiones

Página web (GitHub Pages) que lee en vivo la planilla consolidada **Gestiones** (solo lectura) y muestra:

1. **General**: resultados del grupo en la campaña (margen bruto, margen neto, resultado de gestión, resultado final) y evolución del 25% superior, el promedio y el 25% inferior.
2. **Ranking por campaña**: empresas ordenadas por el indicador elegido y cuadro de resultados completo (cascada desde ingreso neto hasta resultado final).
3. **Evolución por empresa**: mapa de calor empresa × campaña coloreado por cuartil, con consistencia (veces en el 25% superior / inferior) y comparación de hasta 4 empresas.
4. **Análisis comercial**: precio neto de producción contra el precio neto comparativo por empresa, campaña y cultivo, venta de existencias de la campaña anterior y ranking de quién vende mejor.
5. **Cultivos**: por cultivo y campaña, rinde, precio, ingreso, gastos directos, alquiler y margen bruto por empresa.
6. **Indirectos**: estructura, gerenciamiento y administración en U$/ha agrícola o % de la facturación, total y por rubro (hoja Geren-admin-estr).
7. **Ganadería**: resultado ganadero por ha ganadera, gastos por rubro y composición del rodeo al inicio y cierre de la campaña (hojas Ganaderia y Hacienda).
8. **Maquinaria**: ingresos por labores (propias y a terceros) contra gastos del equipo por rubro (hoja Act inter).
9. **Ganancias**: impuesto a las ganancias sobre el resultado antes de impuestos, por campaña y acumulado.
10. **Análisis patrimonial**: liquidez, prueba ácida, estructura, endeudamiento, exposición en dólares, rentabilidad, composición del balance y origen y aplicación de fondos (hoja Patrimonial).
11. **Ficha de empresa**: evolución de una empresa contra el grupo, su puesto cada campaña y sus indicadores agrícolas.
12. **Consistencia**: resultado final de la gestión contra el beneficio neto del patrimonial más dividendos.

Filtros generales: empresas (elegir una o varias; todas las solapas se recalculan solo con esas), indicador, U$/ha o U$ total, promedio simple (cada empresa pesa igual) o ponderado por hectáreas.

## Acceso

Usuario y contraseña. El ID de la planilla está cifrado con las credenciales de cada usuario, así que el código publicado no revela qué planilla se lee.

```
node scripts/usuarios.mjs agregar <usuario> <contraseña> --con <usuarioExistente> <contraseñaExistente>
node scripts/usuarios.mjs quitar <usuario>
git commit -am "Usuarios" && git push
```

## Datos

- Hojas usadas: **Resumen** (resultados por empresa, campaña y actividad) y **MB y MN** (márgenes por cultivo). Columnas buscadas por nombre de encabezado.
- Se leen al abrir y con **Actualizar datos**: no hace falta volver a publicar cuando se carga la planilla.
- La planilla tiene que seguir compartida como *cualquier persona con el enlace puede ver*.
- Para comparar empresas de distinto tamaño, los rankings y cuartiles siempre se calculan en U$/ha.

## Acceso por empresa

Cada empresa tiene su propio usuario. Al entrar ve **solo sus datos** (todas las solapas, salvo Ranking y Evolución por empresa) y una solapa **Tu empresa vs resto** con el resto del grupo agregado: media, P25 y P75, sin nombres. Si en un indicador el resto tiene menos de 3 empresas, el agregado no se muestra.

Cómo se protege: el usuario de una empresa no recibe el ID de la planilla. Recibe un archivo propio de `datos/`, cifrado con una clave que solo tiene esa empresa, con sus filas y el agregado del resto ya calculado. Los datos de las otras empresas nunca llegan a su navegador.

- Los archivos de `datos/` los genera la GitHub Action **Datos por empresa** (`scripts/empresas.mjs`) todos los días a las 7 y a mano desde Actions > Datos por empresa > Run workflow. Necesita los secretos `SHEET_ID` y `MASTER` en Settings > Secrets and variables > Actions.
- Usuarios de empresa: `node scripts/usuarios.mjs empresa <usuario> <contraseña> <EMPRESA> --con <admin> <contraseñaAdmin>`.
- El administrador ve todo y, en la solapa **Vista por empresa**, puede ver exactamente lo que ve cada empresa.
