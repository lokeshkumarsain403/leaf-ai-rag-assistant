const pdfParse = require("pdf-parse");

const extractPDFText = async (buffer) => {
    const result = await pdfParse(buffer);

    return result.text;
};

module.exports = extractPDFText;
