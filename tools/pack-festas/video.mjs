// Vídeo vertical de 15 s (1080x1920) a partir dos visuais já gerados: quatro pratos do restaurante, horário, últimas mesas e fecho.
// Uso (na pasta logos-3d), depois de gerar.mjs:  node tools/pack-festas/video.mjs
import ffmpeg from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { statSync } from 'node:fs';

const OUT = resolve('../pack-festas');
const CENAS = [['_video/prato-peru-9x16.png', 2.5], ['_video/prato-bacalhau-9x16.png', 2.5], ['_video/prato-lombo-9x16.png', 2.5], ['_video/prato-bolo-rei-9x16.png', 2.5], ['03-horario-festas-9x16.png', 2.6], ['08-ultimas-mesas-9x16.png', 2.8], ['05-feliz-natal-1x1.png', 2.6]];
const X = 0.5; // fundido entre cenas
const a = [];
CENAS.forEach(([f, d]) => a.push('-loop', '1', '-t', String(d), '-i', `${OUT}/${f}`));
a.push('-f', 'lavfi', '-t', '15', '-i', 'anullsrc=r=44100:cl=stereo');
const zoom = CENAS.map(([, d], i) => {
  const n = Math.round(d * 30);
  return `[${i}:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x0B0A08,scale=2160:3840,` +
    `zoompan=z='1+0.06*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=1080x1920:fps=30,setsar=1[v${i}]`;
});
let fio = 'v0', t = CENAS[0][1];
const fx = CENAS.slice(1).map(([, d], i) => { const s = `[${fio}][v${i + 1}]xfade=transition=fade:duration=${X}:offset=${(t - X).toFixed(2)}[x${i}]`; fio = `x${i}`; t += d - X; return s; });
a.push('-filter_complex', [...zoom, ...fx, `[${fio}]fade=t=in:st=0:d=0.4,fade=t=out:st=14.4:d=0.6,format=yuv420p[v]`].join(';'),
  '-map', '[v]', '-map', `${CENAS.length}:a`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '4M', '-bufsize', '8M',
  '-c:a', 'aac', '-b:a', '64k', '-t', '15', '-movflags', '+faststart', '-y', `${OUT}/09-video-festas-9x16.mp4`);
execFileSync(ffmpeg, a, { stdio: 'ignore' });
console.log('ok 09-video-festas-9x16.mp4', (statSync(`${OUT}/09-video-festas-9x16.mp4`).size / 1048576).toFixed(1), 'MB');
