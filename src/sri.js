const fs = require('fs');

// Define the source folders
const sourceFolders = ['article', 'auth', 'comment', 'user'];

// Define the destination file path
const destinationFilePath = 'combined-code.js';

// Read the contents of each file in the source folders and write them to the destination file
fs.writeFileSync(destinationFilePath, '');
const writeStream = fs.createWriteStream(destinationFilePath, { flags: 'a' });

sourceFolders.forEach((folder) => {
  const files = fs.readdirSync(`./${folder}`);
  files.forEach((file) => {
    const fileContents = fs.readFileSync(`./${folder}/${file}`, 'utf8');
    writeStream.write(`// ${file}\n${fileContents}\n`);
  });
});

console.log('Combined code written to:', destinationFilePath);