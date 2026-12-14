#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <malloc.h>
#include <string.h>
#include "../include/cs457_crypto.h"

#define MAX_SIZE 100
#define KEY_SIZE 8

int main(){
    char* plaintext = malloc(sizeof(char) * MAX_SIZE);

    printf("Enter the plaintext: ");
    fgets(plaintext, MAX_SIZE, stdin);

    int plaintext_length = strlen(plaintext);

    unsigned char key[KEY_SIZE];
    int fd = open("/dev/random", O_RDONLY);
    read(fd, key, KEY_SIZE);
    key[KEY_SIZE-1] = '\0';
    close(fd);

    printf("Key (in hex format): ");
    for(int i =0; i<KEY_SIZE; i++){
        printf("%X", key[i]);
    }
    printf("\n");

    char* ciphertext = one_time_pad_encr(plaintext, plaintext_length, key);
    printf("Encrypted: %s\n", ciphertext);

    char* decrypted = one_time_pad_decr(ciphertext,plaintext_length,key);
    printf("Decrypted: %s\n", decrypted);

    free(plaintext);
    free(ciphertext);
    free(decrypted);
}

