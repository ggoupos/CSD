import csv
import string
import re

# Function to calculate character frequency


def calculate_frequency(text, cipher_type):
    frequency = {}
    total_characters = 0

    if cipher_type in ["homophonic", "book", "polybiusSquare"]:
        # Split text into symbols by spaces for specific ciphers
        symbols = re.split(r'\s+', text)
        for symbol in symbols:
            if symbol:
                if symbol in frequency:
                    frequency[symbol] += 1
                else:
                    frequency[symbol] = 1
                total_characters += 1
    else:
        for char in text:
            if char.isalnum() or char in string.punctuation:
                if char in frequency:
                    frequency[char] += 1
                else:
                    frequency[char] = 1
                total_characters += 1

    # Sort the frequency dictionary by character/symbol
    sorted_frequency = {k: v for k, v in sorted(frequency.items())}

    return sorted_frequency, total_characters


# List of ciphertext file names and their corresponding cipher types
ciphertext_files = ["caesar.txt", "vigenere.txt", "autoKey.txt", "book.txt", "homophonic.txt",
                    "monoalphabetic.txt", "otp.txt", "playfair.txt", "polybiusSquare.txt", "runningKey.txt"]

cipher_types = {
    "caesar.txt": "caesar",
    "vigenere.txt": "vigenere",
    "autoKey.txt": "autoKey",
    "book.txt": "book",
    "homophonic.txt": "homophonic",
    "monoalphabetic.txt": "monoalphabetic",
    "otp.txt": "otp",
    "playfair.txt": "playfair",
    "polybiusSquare.txt": "polybiusSquare",
    "runningKey.txt": "runningKey"
}

# Create a CSV file to store the results
with open('frequency_results.csv', mode='w', newline='') as csv_file:
    writer = csv.writer(csv_file)

    # Write header row
    writer.writerow(['Ciphertext', 'Character/Symbol',
                    'Frequency', 'Percentage'])

    for file_name in ciphertext_files:
        with open(file_name, 'r') as file:
            text = file.read()
            cipher_type = cipher_types[file_name]
            frequency, total_characters = calculate_frequency(
                text, cipher_type)

            # Write the results to the CSV file
            for char_or_symbol, count in frequency.items():
                percentage = (count / total_characters) * 100
                writer.writerow([file_name, char_or_symbol, count, percentage])

print("Frequency results have been written to 'frequency_results.csv'.")
