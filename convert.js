// import fs from 'fs';
// import readline from 'readline';
// import path from 'path';
// import { fileURLToPath } from 'url';

// // __dirname support
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // File paths
// const inputPath = path.join(__dirname, 'data', 'newdataset.jsonl');
// const outputPath = path.join(__dirname, 'output.json');

// // Read from .jsonl file
// const readStream = fs.createReadStream(inputPath);

// // Create line-by-line interface
// const rl = readline.createInterface({
//   input: readStream,
//   crlfDelay: Infinity
// });

// // Write stream to output file
// const writeStream = fs.createWriteStream(outputPath);
// writeStream.write('[\n');

// let isFirst = true;

// rl.on('line', (line) => {
//   try {
//     const obj = JSON.parse(line);
//     const jsonStr = JSON.stringify(obj, null, 2);

//     if (!isFirst) {
//       writeStream.write(',\n');
//     }

//     writeStream.write(jsonStr);
//     isFirst = false;
//   } catch (err) {
//     console.error('⚠️ Skipping invalid JSON line:', line);
//   }
// });

// rl.on('close', () => {
//   writeStream.write('\n]');
//   writeStream.end();
//   console.log('✅ JSONL converted to output.json without memory overload.');
// });
