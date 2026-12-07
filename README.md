# CREA HDX · Análisis de gestiones

Página web (GitHub Pages) que lee en vivo la planilla consolidada **Gestiones** (solo lectura) y muestra:

1. **Panorama**: resultados del grupo en la campaña (margen bruto, margen neto, resultado de gestión, resultado final) y evolución del 25% superior, el promedio y el 25% inferior.
2. **Ranking por campaña**: empresas ordenadas por el indicador elegido y cuadro de resultados completo (cascada desde ingreso neto hasta resultado final).
3. **Evolución por empresa**: mapa de calor empresa × campaña coloreado por cuartil, con consistencia (veces en el 25% superior / inferior) y comparación de hasta 4 empresas.
4. **Mejores vs resto**: qué diferencia a las empresas con mejores resultados: escala, % agrícola, tenencia de la tierra, intensificación, mezcla de cultivos, cascada de resultados, gastos directos por rubro, alquiler y rindes.
5. **Cultivos**: por cultivo y campaña, rinde, precio, ingreso, gastos directos, alquiler y margen bruto por empresa.
6. **Análisis patrimonial**: liquidez, prueba ácida, estructura, endeudamiento, exposición en dólares, rentabilidad, composición del balance y origen y aplicación de fondos (hoja Patrimonial).
7. **Ficha de empresa**: evolución de una empresa contra el grupo, su puesto cada campaña y sus indicadores agrícolas.

Filtros generales: indicador, U$/ha o U$ total, promedio simple (cada empresa pesa igual) o ponderado por hectáreas.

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
