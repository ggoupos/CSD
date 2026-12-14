import random


def create_grid():

    # Define the alphabet with 'J' replaced by 'I'
    alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"
    alphabet = list(alphabet)
    random.shuffle(alphabet)

    grid = [[' ' for _ in range(5)] for _ in range(5)]

    # Fill the grid with shuffled alphabet characters
    for i in range(5):
        for j in range(5):
            grid[i][j] = alphabet[i * 5 + j]
    return grid


def encrypt(plaintext, grid):

    plaintext = plaintext.replace(' ', '').upper()

    ciphertext = ''

    # Iterate through each character in the plaintext
    for char in plaintext:
        if char == 'J':
            char = 'I'  # Replace 'J' with 'I'

        # Find the row and column of the character in the grid
        for i in range(5):
            for j in range(5):
                if grid[i][j] == char:
                    # Append the row and column indices as numbers to the ciphertext
                    ciphertext += str(i + 1) + str(j + 1)
    return ciphertext


def decrypt(ciphertext, grid):
    plaintext = ''

    # Process the ciphertext two digits at a time
    for i in range(0, len(ciphertext), 2):
        # Extract the row and column indices from the pair of digits
        row = int(ciphertext[i]) - 1
        col = int(ciphertext[i + 1]) - 1

        # Find the character in the grid based on the row and column indices
        plaintext += grid[row][col]
    return plaintext


def main():

    grid = create_grid()
    print("Generated Grid:")
    for row in grid:
        print(' '.join(row))

    plaintext = input("Enter plaintext: ")
    print("Plaintext:", plaintext)

    ciphertext = encrypt(plaintext, grid)
    print("Encrypted:", ciphertext)

    decrypted_text = decrypt(ciphertext, grid)
    print("Decrypted:", decrypted_text)


if __name__ == "__main__":
    main()
