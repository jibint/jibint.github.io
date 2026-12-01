import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({root:'github-pages',publicDir:'../public',plugins:[react()],resolve:{alias:{'@':path.resolve('.')}},build:{outDir:'../pages-dist',emptyOutDir:true,assetsDir:'assets',target:'es2020'},server:{host:'127.0.0.1',port:5195}});
