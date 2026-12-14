import sys
import math

def decrypt(ciphertext, keyword):

    # Remove spaces and convert both the ciphertext and keyword to uppercase
    ciphertext = ciphertext.replace(" ", "").upper()
    keyword = keyword.upper()

    # Calculate the number of columns and rows for the grid
    num_columns = len(keyword)
    num_rows = math.ceil((len(ciphertext) / len(keyword)))

    grid = [[] for i in keyword]

    # Fill the grid with characters from the ciphertext
    for pos, letter in enumerate(ciphertext):
        grid[pos//num_rows].append(letter)

    grid.reverse()

    # Sort the keyword and insert it at the beginning of each column
    for pos, letter in enumerate(sorted(keyword)):
        grid[pos].insert(0, letter)

    # Create a new grid and arrange columns according to the sorted keyword
    new_grid = []
    for pos, letter in enumerate(keyword):
        for sorted_pos, sorted_column in enumerate(grid):
            if sorted_column[0] != letter:
                continue

            temp = grid.pop(sorted_pos)
            new_grid.insert(pos, temp)
            break

    # Remove the keyword letters from the new grid
    for list in new_grid:
        list.pop(0)

    # Reconstruct the plaintext by cycling through the grid
    plaintext=''
    for times in range(len(ciphertext)):
        plaintext += new_grid[times%num_columns].pop(0)

    # Remove any '#' characters from the plaintext
    plaintext = plaintext.replace('#','')

    return plaintext


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python decrypt.py <ciphertext> <keyword>")
        sys.exit(1)

    # Get the keyword and ciphertext from command line arguments
    keyword = sys.argv[2]
    text = sys.argv[1]

    print("Ciphered Text:", text)
    print("Keyword:", keyword)

    # Call the decrypt function and print the decrypted text
    decrypted_text = decrypt(text, keyword)
    print("Decrypted Text:", decrypted_text)