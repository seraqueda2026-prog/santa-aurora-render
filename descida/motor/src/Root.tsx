import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
export const Root = () => <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
