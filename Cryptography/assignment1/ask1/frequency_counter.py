import csv


def calculate_letter_frequency(text):
    total_letters = 0
    letter_freq = {}

    for char in text:
        if char.isalpha():
            char = char.lower()
            letter_freq[char] = letter_freq.get(char, 0) + 1
            total_letters += 1

    letter_percentage = {letter: count / total_letters *
                         100 for letter, count in letter_freq.items()}

    return letter_freq, letter_percentage


def save_frequency_to_csv(filename, letter_frequency, letter_percentage):
    with open(filename, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['Letter', 'Frequency', 'Percentage'])
        for letter, count in letter_frequency.items():
            writer.writerow([letter, count, letter_percentage[letter]])


# Process and save results for each input file
file_names = ["textsinTXT/AStudyInPink.txt",
              "textsinTXT/The_Adventures_of_Sherlock_Holmes.txt", "textsinTXT/The_Hound_of_the_Baskervilles.txt"]

for i, file_name in enumerate(file_names, start=1):
    with open(file_name, "r") as file:
        text = file.read()
        letter_frequency, letter_percentage = calculate_letter_frequency(text)
        output_filename = f"output{i}.csv"
        save_frequency_to_csv(
            output_filename, letter_frequency, letter_percentage)
        print(
            f"Letter frequency for {file_name} saved to {output_filename} in CSV format.")
