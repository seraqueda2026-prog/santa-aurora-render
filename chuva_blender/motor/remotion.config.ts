import {Config} from '@remotion/cli/config';
import path from 'path';
// Mac: use the GPU (Metal). Other systems keep Remotion's default.
if (process.platform === 'darwin') Config.setChromiumOpenGlRenderer('angle');
// models exported by the Blender scripts (../blender) live in ./assets
Config.setPublicDir('./assets');
// @story = src/videos/<VIDEO>
Config.overrideWebpackConfig((c) => {
  const v = process.env.VIDEO || 'chuva';
  return {...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/videos', v)}}};
});
