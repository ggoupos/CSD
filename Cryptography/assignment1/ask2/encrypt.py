import sys
import math

def encrypt(plaintext, keyword):

    # Remove spaces and convert both the plaintext and keyword to uppercase
    plaintext = plaintext.replace(" ", "").upper()
    keyword = keyword.upper()

        # Determine the number of columns and rows for the grid
    num_columns = len(keyword)
    num_rows = math.ceil((len(plaintext) / len(keyword))) + 1

    # Initialize the grid with a fill character '#'
    grid = [['#' for _ in range(num_rows)] for _ in range(num_columns)]

    # Fill the first row of the grid with the keyword
    for pos, letter in enumerate(keyword):
        grid[pos][0] = letter

    # Fill the remaining rows of the grid with the plaintext
    for pos,letter in enumerate(plaintext):
        grid[pos%num_columns][pos//num_columns+1] = letter

    # Sort the grid based on the first character of each column (the keyword)
    grid = sorted(grid, key=lambda c:c[0])
    
    grid.reverse()

    # Create the ciphertext by joining the characters in each column (excluding the first character, which is the keyword)
    ciphertext = "".join("".join(row[1:]) for row in grid)

    return ciphertext


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python encrypt.py <plaintext> <keyword>")
        sys.exit(1)

    # Get the keyword and plaintext from command line arguments
    keyword = sys.argv[2]
    text = sys.argv[1]

    print("Original Text:", text)
    print("Keyword:", keyword)

    # Call the encrypt function and print the encrypted text
    ciphertext = encrypt(text, keyword)
    print("Encrypted Text:", ciphertext)