# ABT Restaurante: identidade 3D, convites e site

Pacote digital do ABT Restaurante, feito com Vite, React, three.js (react-three-fiber) e framer-motion.

| Página | O que tem |
| --- | --- |
| `index.html` | Apresentação animada das propostas de logotipo 3D |
| `kit.html` | Kit do Selo da casa: SVG, ícones de app e convites em PNG |
| `convites.html` | Convites animados de Véspera de Natal (`#natal`) e Passagem de Ano (`#ano-novo`) |
| `site.html` | Site imersivo: abertura de Natal e Ano Novo, entrada no restaurante, menu com os pratos, festas e reservas |
| `selo.html` | Apresentação animada do logótipo escolhido, o Selo da casa |

## Comandos

```
npm install
npm run dev     # http://localhost:5179
npm run build   # gera dist/
```

Ferramentas em `tools/`: `glyphs.mjs` (letras Montserrat para o 3D), `kit.mjs` (ficheiros do kit), `convite-png.mjs` (convites em PNG), `menu-img.mjs` (fotos do menu em WebP), `festas-img.mjs` (fotos de Natal e Ano Novo em WebP).

As fotos de `public/festas/` vieram da internet: confirmar os direitos de uso (ou trocar por fotos próprias) antes da publicação final. Nomes, preços e contactos marcados «a indicar» aguardam confirmação do restaurante. Textos públicos a rever por um falante angolano; nada é publicado sem validação da direção.
