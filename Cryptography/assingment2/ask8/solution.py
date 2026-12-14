import matplotlib.pyplot as plt
import os
import time
from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305


# Define a function to measure the time of encryption and decryption
def measure_time(cipher, data, nonce):
    start = time.time()
    ciphertext = cipher.encrypt(nonce, data, None)
    end = time.time()
    encrypt_time = end - start
    start = time.time()
    plaintext = cipher.decrypt(nonce, ciphertext, None)
    end = time.time()
    decrypt_time = end - start
    return encrypt_time, decrypt_time


# Plot the data using matplotlib
def plot_combined_results(results, cipher_names):
    # Initialize lists to store the mean times and standard deviations
    encrypt_means, decrypt_means, encrypt_stds, decrypt_stds = [], [], [], []

    # Extract and calculate mean and standard deviation for each cipher
    for cipher_results in results.values():
        encrypt_times = [result[0] for result in cipher_results]
        decrypt_times = [result[1] for result in cipher_results]

        encrypt_mean = sum(encrypt_times) / len(encrypt_times)
        encrypt_std = (sum((t - encrypt_mean) **
                       2 for t in encrypt_times) / len(encrypt_times)) ** 0.5
        decrypt_mean = sum(decrypt_times) / len(decrypt_times)
        decrypt_std = (sum((t - decrypt_mean) **
                       2 for t in decrypt_times) / len(decrypt_times)) ** 0.5

        encrypt_means.append(encrypt_mean)
        decrypt_means.append(decrypt_mean)
        encrypt_stds.append(encrypt_std)
        decrypt_stds.append(decrypt_std)

    # Plot the combined results
    bar_width = 0.35
    index = range(len(cipher_names))
    plt.bar(index, encrypt_means, bar_width,
            label='Encryption', yerr=encrypt_stds)
    plt.bar([i + bar_width for i in index], decrypt_means,
            bar_width, label='Decryption', yerr=decrypt_stds)

    # Add labels and title
    plt.xlabel('Ciphers')
    plt.ylabel('Time (seconds)')
    plt.title('Combined Cipher Results')
    plt.xticks([i + bar_width / 2 for i in index], cipher_names)
    plt.legend()

    plt.savefig('combined_cipher_plot.png')


def main():
    # Generate a large amount of random data (at least 100MB)
    data = os.urandom(100 * 1024 * 1024)  # 100 MB

    # Generate random keys and nonces
    key = os.urandom(32)  # 256-bit key
    nonce = os.urandom(12)  # 96-bit nonce

    # Create cipher objects
    aesgcm = AESGCM(key)
    chacha20poly1305 = ChaCha20Poly1305(key)

    # Run the function a few times and store the results
    results = {"GCM": [], "ChaCha20-Poly1305": []}
    for i in range(10):
        results["GCM"].append(measure_time(aesgcm, data, nonce))
        results["ChaCha20-Poly1305"].append(
            measure_time(chacha20poly1305, data, nonce))

    # List of cipher names
    cipher_names = ["GCM", "ChaCha20-Poly1305"]

    # Plot the combined results for each cipher
    plot_combined_results(results, cipher_names)


if __name__ == "__main__":
    main()
