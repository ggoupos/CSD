import fitz  # PyMuPDF
import os


def extract_text_from_pdf(pdf_file_path, txt_file_path):
    # Open the PDF file
    pdf_document = fitz.open(pdf_file_path)

    # Initialize an empty string to store the extracted text
    extracted_text = ""

    # Iterate through each page in the PDF
    for page_number in range(len(pdf_document)):
        page = pdf_document[page_number]
        text = page.get_text("text")
        extracted_text += text

    # Close the PDF document
    pdf_document.close()

    # Save the extracted text to a .txt file
    with open(txt_file_path, "w", encoding="utf-8") as txt_file:
        txt_file.write(extracted_text)

    print(f"Text extracted from PDF and saved to {txt_file_path}")


def main():
    # Replace with your PDF file path
    pdf_file_path = "texts/The_Hound_of_the_Baskervilles.pdf"
    # Replace with your desired output .txt file path
    txt_file_path = "The_Hound_of_the_Baskervilles.txt"

    extract_text_from_pdf(pdf_file_path, txt_file_path)


if __name__ == "__main__":
    main()
