// Temporary local type shims to satisfy TS in environments without @types/node installed
declare module 'path';
declare module 'url';
declare module 'fs/promises';
declare module 'os';
declare const process: any;
declare const __dirname: string;
declare const __filename: string;
declare const global: any;
