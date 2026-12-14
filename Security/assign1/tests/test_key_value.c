#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../include/cs457_crypto.h"

#define MAX_KEY_LEN 32

int main(int argc, char *argv[]) {
    if (argc < 5) {
        printf("Usage: %s add -f <filename> <key> <value>\n", argv[0]);
        return EXIT_FAILURE;
    }

    if (strcmp(argv[1], "add") != 0 && strcmp(argv[1], "read") != 0 && strcmp(argv[1], "range-read") != 0) {
        printf("Invalid command. \n");
        return EXIT_FAILURE;
    }

    char password[MAX_KEY_LEN];
    printf("Enter password: ");
    scanf("%s", password);

    const char *filename = argv[3];
    const char *key = argv[4];

    if((strcmp(argv[1], "add") == 0)) {
        const char *value = argv[5];

        add_to_database(filename, key, value, password);
        printf("Entry added successfully!\n");

    }

    if((strcmp(argv[1], "read") == 0)){
        read_database(filename, password, key);
    }

    if((strcmp(argv[1], "range-read") == 0)){
        const char *key1 = argv[4];
        const char *key2 = argv[5];

        if(atoi(key1) >= atoi(key2)) {
            perror("Key1 must be smaller than Key2\n");
            exit(2);
        }

        read_range_database(filename, password, key1, key2);
    }

    return EXIT_SUCCESS;
}

