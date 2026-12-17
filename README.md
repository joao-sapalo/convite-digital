# ABT Restaurante: identidade 3D, convites e site

Pacote digital do ABT Restaurante, feito com Vite, React, three.js (react-three-fiber) e framer-motion.

| Página | O que tem |
| --- | --- |
| `index.html` | Apresentação animada das propostas de logotipo 3D |
| `kit.html` | Kit do Selo da casa: SVG, ícones de app e convites em PNG |
| `convites.html` | Convites animados de Véspera de Natal (`#natal`) e Passagem de Ano (`#ano-novo`) |
| `site.html` | Site imersivo: entrada no restaurante, faixa de Natal e Ano Novo, menu com os pratos, festas e reservas |
| `selo.html` | Apresentação animada do logótipo escolhido, o Selo da casa |

## Comandos

```
npm install
npm run dev     # http://localhost:5179
npm run build   # gera dist/
```

Ferramentas em `tools/`: `glyphs.mjs` (letras Montserrat para o 3D), `kit.mjs` (ficheiros do kit), `convite-png.mjs` (convites em PNG), `menu-img.mjs` (fotos do menu em WebP), `festas-img.mjs` (fotos de Natal e Ano Novo em WebP).

As fotos de `public/festas/` vieram da internet: confirmar os direitos de uso (ou trocar por fotos próprias) antes da publicação final. Nomes, preços e contactos marcados «a indicar» aguardam confirmação do restaurante. Textos públicos a rever por um falante angolano; nada é publicado sem validação da direção.

## Convite: equipa e pré-visualização
- `equipa.html` (uso interno nas visitas): escreve-se o nome e a noite e a página cria o link do convite, com QR code, «Copiar», «Enviar pelo WhatsApp» e «Descarregar QR». Não guarda dados.
- Links do convite: `?para=Nome&noite=natal` ou `?noite=ano-novo`.
- `public/index.php`: no servidor serve o convite com o título e a imagem de pré-visualização certos para cada link (o WhatsApp não corre JavaScript). Precisa de `DirectoryIndex index.php convite.html` no `.htaccess` do subdomínio.
- `tools/og-img.mjs`: gera `public/kit/og-natal.jpg` e `og-ano-novo.jpg` (1200×630) a partir do envelope do convite. Correr com `node tools/og-img.mjs`.

## Manual da marca (identidade-visual-abt-restaurant.africabuildstech.ao)
- `identidade.html` + `src/identidade.jsx` / `identidade.css`: logótipo e como nasceu, paleta completa (`src/identidade-paleta.js`), letra, regras de uso, logótipo animado, aplicações e as peças digitais.
- `node tools/motion-logo.mjs`: logótipo animado em MP4 (9:16, 4:5, 1:1, 16:9) em `public/identidade/motion/`. `--prever <i> <ficheiro.jpg>` faz uma folha de contacto sem codificar.
- `node tools/identidade-kit.mjs`: logótipos em SVG/PNG, ícones, `paleta.css`, `paleta.json` e o zip completo em `public/identidade/`.
