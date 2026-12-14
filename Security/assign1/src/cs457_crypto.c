#include <ctype.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <openssl/evp.h>
#include "../include/cs457_crypto.h"
#include <math.h>

#define MAX_KEY_LEN 32
#define MAX_VALUE_LEN 64

int mod(int a, int b)
{
    int r = a % b;
    return r < 0 ? r + b : r;
}

int find_index(char ch, char trithemious[26][26]){
    for (int j = 0; j < 26; j++)
        if (trithemious[j][0] == ch) return j;

    return -1;
}

char* one_time_pad_encr(char* plaintext, int length, unsigned char* key){
    char* encrypted = malloc(sizeof(char) * length+1);

    int text_counter = 0;
    int key_counter = 0;
    for(int i =0; i<length;i++){
        if(key[key_counter] == '\0') key_counter = 0;
        encrypted[text_counter] = plaintext[text_counter] ^ key[key_counter++];
        text_counter++;
    }
    encrypted[length-1] = '\0';
    return encrypted;
}
char* one_time_pad_decr(char* ciphertext, int length, unsigned char* key){
    char* decrypted = malloc(sizeof(char) * length + 1);

    int text_counter = 0;
    int key_counter = 0;
    for(int i =0; i<length;i++){
        if(key[key_counter] == '\0') key_counter = 0;
        decrypted[text_counter] = ciphertext[text_counter] ^ key[key_counter++];
        text_counter++;
    }
    decrypted[length-1] = '\0';

    return decrypted;
}

char* affine_encr(char* plaintext, int length){
    char* encrypted = malloc(sizeof(char) * length + 1);

    for(int i = 0; i<length; i++){
        encrypted[i] = toupper(plaintext[i]);
        if(plaintext[i] == ' ') {
            encrypted[i] = plaintext[i];
        }
        else {
            int numeric_value = mod((5 * ((int) encrypted[i] - 65 ) + 8) , 26);
            encrypted[i] = numeric_value + 65;
        }
    }
    encrypted[length-1] = '\0';

    return encrypted;
}

char* affine_decr(char* ciphertext, int length){
    char* decrypted = malloc(sizeof(char) * length + 1);

    for(int i = 0; i<length; i++){
        decrypted[i] = toupper(ciphertext[i]);
        if(ciphertext[i] == ' ') {
            decrypted[i] = ciphertext[i];
        }
        else {
            int numeric_value = mod((21 * (((int) decrypted[i] - 65) - 8)) , 26);
            decrypted[i] = numeric_value + 65;
        }
    }
    decrypted[length-1] = '\0';
    return decrypted;
}

char* trithemius_encr(char* plaintext, int length){
    char trithemious[26][26];
    for(int i = 0 ; i < 26 ; i++){
        for(int j = 0; j < 26; j++)
            trithemious[i][j] = 'A' + (i + j) % 26;
    }

    char* encrypted = malloc(sizeof(char) * length + 1);

    int counter = 0;
    for(int i = 0; i<length; i++){
        encrypted[i] = toupper(plaintext[i]);

        if(encrypted[i] < 'A' || encrypted[i] > 'Z')  encrypted[i] = plaintext[i];
        else {
            int index = find_index(encrypted[i], trithemious);
            if( index == -1) {
                printf("An error occurred\n");
                exit(-1);
            }
            if(counter > 25) counter = 0;
            encrypted[i] = trithemious[index][counter++];
        }
    }

    encrypted[length-1] = '\0';

    return encrypted;
}

char* trithemius_decr(char* ciphertext, int length){
    char trithemious[26][26];
    for(int i = 0 ; i < 26 ; i++){
        for(int j = 0; j < 26; j++)
            trithemious[i][j] = 'A' + (i + j) % 26;
    }

    char* decrypted = malloc(sizeof(char) * length + 1);

    int counter = 0;
    for(int i = 0; i<length; i++){
        decrypted[i] = toupper(ciphertext[i]);

        if(decrypted[i] < 'A' || decrypted[i] > 'Z')  decrypted[i] = ciphertext[i];
        else {
            int index = find_index(decrypted[i], trithemious);
            if( index == -1) {
                printf("An error occurred\n");
                exit(-1);
            }
            if(counter > 25) counter = 0;
            decrypted[i] = trithemious[mod((26-counter++),26)][index];
        }
    }

    decrypted[length-1] = '\0';

    return decrypted;
}

char* scytale_encr(char* plaintext, int length, int turns){
    char scytale[100][1000];
    char* result = (char*)malloc(length * sizeof(char) + 1 );

    plaintext[length] = '#';
    for(int i =0; i< 100; i++){
        for(int j = 0; j < 1000; j++) {
            scytale[i][j] = '#';
        }
    }

    int counter = 0;
    for(int i =0; i< length/turns; i++){
        for(int j = 0; j < turns; j++){
            if(counter > length) break;

            scytale[i][j] = plaintext[counter++];
        }
    }

    counter = 0;
    for(int i =0; i< turns; i++){
        for(int j = 0; j < ceil((float)length/(float)turns); j++){
            if(scytale[j][i] != '#')
                result[counter++] = scytale[j][i];
        }
    }
    result[length] = '\0';

    return result;
}

char* scytale_decr(char* ciphertext, int length, int turns){
    char scytale[100][1000];
    char* result = (char*)malloc(length * sizeof(char));

    for(int i =0; i< 100; i++){
        for(int j = 0; j < 1000; j++) {
            scytale[i][j] = '#';
        }
    }

    int counter = 0;
    for(int i =0; i< turns; i++){
        for(int j = 0; j < length/turns; j++){
            if(counter > length) break;
            scytale[j][i] = ciphertext[counter++];
        }
    }


    counter = 0;
    for(int i =0; i< length/turns; i++){
        for(int j = 0; j < turns ; j++){
            if(counter > length) break;
            result[counter++] = scytale[i][j];
        }
    }

    result[length] = '\0';
    return result;
}

char* rail_fence_encr(char* plaintext, int length, int rails){
    char rails_fence[100][1000];
    char* result = (char*)malloc((length + rails) * sizeof(char));

    for(int i =0; i<100;i++){
        for(int j= 0; j<1000; j++){
            rails_fence[i][j] = ' ';
        }
    }

    int counter1 = 0;
    int counter2 = 0;
    int times = 0;
    for(int i = 0; i<length;i++){
        rails_fence[counter1++][counter2++] = plaintext[i];
        times++;
        if(times % rails == 0){
            counter1 -= 2;
            times--;
            while(times > 0) {
                rails_fence[counter1--][counter2++] = plaintext[++i];
                times--;
            }
            counter1 += 2;
            times++;
        }
    }

    rails_fence[0][length] = ' ';

    int counter = 0;
    for(int i =0; i<rails;i++){
        for(int j= 0; j<length+rails; j++){
            if(rails_fence[i][j] != ' ') result[counter++] = rails_fence[i][j];
            printf("%c", rails_fence[i][j]);
        }
        result[counter++] = ' ';
        printf("\n");
    }

    result[length+rails] = '\0';
    return result;
}

char pop_letter(char* string){
    char first_char = string[0];

    int i =0 ;
    while(string[i] != ' '){
        string[i] = string[i+1];
        i++;
    }

    return first_char;
}

char* rail_fence_decr(char* ciphertext, int length, int rails){
    char rails_fence[100][1000];
    char* result = (char*)malloc((length + rails) * sizeof(char));

    for(int i =0; i<100;i++){
        for(int j= 0; j<1000; j++){
            rails_fence[i][j] = ' ';
        }
    }

    int counter1=0;
    int counter2=0;
    for(int i =0; i< length; i++){
        rails_fence[counter1][counter2++] = ciphertext[i];
        if(ciphertext[i] == ' '){
            counter1++;
            counter2 = 0;
        }
    }

    counter1 = 0;
    for(int i =0; i<length-rails;){
        while(rails_fence[counter1][0] != ' '){
            result[i++] = pop_letter(rails_fence[counter1++]);
        }
        counter1 -= 2;
        while(counter1 != -1 && rails_fence[counter1][0] != ' '){
            result[i++] = pop_letter(rails_fence[counter1--]);
        }
        counter1 += 2;
    }

    result[length-rails] = '\0';
    return result;
}

void generate_key_iv(const char *password, unsigned char *key, unsigned char *iv) {

    const EVP_CIPHER *cipher = EVP_aes_256_cbc();
    const unsigned char *salt = (const unsigned char *)"test";
    const int iterations = 1;

    if (EVP_BytesToKey(cipher, EVP_sha256(), salt, (const unsigned char *)password, strlen(password), iterations, key, iv) != EVP_CIPHER_key_length(cipher)) {
        perror("Error deriving key and IV");
        exit(EXIT_FAILURE);
    }
}

void add_to_database(const char *filename, const char *key, const char *value, const char *password) {
    FILE *db_file = fopen(filename, "a");
    if (!db_file) {
        perror("Error opening database file");
        exit(EXIT_FAILURE);
    }

    int len;
    char encrypted_key[MAX_KEY_LEN];
    char encrypted_value[MAX_VALUE_LEN];

    len = aes_encrypt(key, password, encrypted_key);
    for (int i = 0; i < len; ++i) {
        fprintf(db_file, "%c", encrypted_key[i]);
    }
    fprintf(db_file, ",");

    len = aes_encrypt(value, password, encrypted_value);
    for (int i = 0; i < len; ++i) {
        fprintf(db_file, "%c", encrypted_value[i]);
    }
    fprintf(db_file, "\n");

    fclose(db_file);
}

int aes_encrypt(const char *input, const char *password, char *output) {
    OpenSSL_add_all_algorithms();

    unsigned char key[EVP_MAX_KEY_LENGTH];
    unsigned char iv[EVP_MAX_IV_LENGTH];
    generate_key_iv(password, key, iv);

    EVP_CIPHER_CTX *ctx = EVP_CIPHER_CTX_new();
    if (!ctx) {
        perror("Error creating cipher context");
        exit(EXIT_FAILURE);
    }

    if (1 != EVP_EncryptInit_ex(ctx, EVP_aes_256_cbc(), NULL, key, iv)) {
        perror("Error initializing encryption");
        exit(EXIT_FAILURE);
    }

    int len;
    if (1 != EVP_EncryptUpdate(ctx, (unsigned char *)output, &len, (const unsigned char *)input, strlen((char*)input))) {
        perror("Error encrypting data");
        exit(EXIT_FAILURE);
    }

    int final_len;
    if (1 != EVP_EncryptFinal_ex(ctx, (unsigned char *)output + len, &final_len)) {
        perror("Error finalizing encryption");
        exit(EXIT_FAILURE);
    }
    len += final_len;

    EVP_CIPHER_CTX_free(ctx);

    return len;
}

void read_database(const char *filename, const char *password, const char* keyInput){
    FILE *db_file = fopen(filename, "r");
    if (!db_file) {
        perror("Error opening database file");
        exit(EXIT_FAILURE);
    }

    char line[1000];
    char decrypted_key[MAX_KEY_LEN];
    char decrypted_value[MAX_VALUE_LEN];

    while (fgets(line, sizeof(line), db_file)) {
        char *token = strtok(line, ",");
        if (token == NULL) {
            continue;
        }
        char encrypted_key[MAX_KEY_LEN];
        strncpy(encrypted_key, token, MAX_KEY_LEN);

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        char encrypted_value[MAX_VALUE_LEN];
        strncpy(encrypted_value, token, MAX_VALUE_LEN);

        int key_length;
        int value_length;

        key_length = aes_decrypt(encrypted_key, password, decrypted_key, 16);
        decrypted_key[key_length] = '\0';

        if(key_length != 0 && strcmp(keyInput,decrypted_key) == 0){
            value_length = aes_decrypt(encrypted_value, password, decrypted_value, 16);
            decrypted_value[value_length] = '\0';

            printf("Key: %s, Value: %s\n", decrypted_key, decrypted_value);
        }
    }

    fclose(db_file);
}

int aes_decrypt(unsigned char *ciphertext, const char *password, char *output, int ciphertext_length) {
    OpenSSL_add_all_algorithms();

    unsigned char key[EVP_MAX_KEY_LENGTH];
    unsigned char iv[EVP_MAX_IV_LENGTH];
    generate_key_iv(password, key, iv);

    EVP_CIPHER_CTX *ctx = EVP_CIPHER_CTX_new();
    if (!ctx) {
        perror("Error creating cipher context");
        exit(EXIT_FAILURE);
    }

    if (1 != EVP_DecryptInit_ex(ctx, EVP_aes_256_cbc(), NULL, key, iv)) {
        perror("Error initializing decryption");
        exit(EXIT_FAILURE);
    }

    int len;
    if (1 != EVP_DecryptUpdate(ctx, (unsigned char *)output, &len, ciphertext, ciphertext_length)) {
        perror("Error decrypting data");
        exit(EXIT_FAILURE);
    }

    int final_len;
    if (1 != EVP_DecryptFinal_ex(ctx, (unsigned char *)output + len, &final_len)) {
        //perror("Error finalizing decryption");
        //exit(EXIT_FAILURE);
        return 0;
    }
    len += final_len;

    EVP_CIPHER_CTX_free(ctx);

    return len;
}

void read_range_database(const char *filename, const char *password, const char* keyInput1, const char* keyInput2){
    FILE *db_file = fopen(filename, "r");
    if (!db_file) {
        perror("Error opening database file");
        exit(EXIT_FAILURE);
    }

    char line[1000];
    char decrypted_key[MAX_KEY_LEN];
    char decrypted_value[MAX_VALUE_LEN];

    while (fgets(line, sizeof(line), db_file)) {

        char *token = strtok(line, ",");
        if (token == NULL) {
            continue;
        }
        char encrypted_key[MAX_KEY_LEN];
        strncpy(encrypted_key, token, MAX_KEY_LEN);

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        char encrypted_value[MAX_VALUE_LEN];
        strncpy(encrypted_value, token, MAX_VALUE_LEN);

        int key_length;
        int value_length;

        key_length = aes_decrypt(encrypted_key, password, decrypted_key, 16);
        decrypted_key[key_length] = '\0';

        if(key_length != 0 && atoi(decrypted_key) > atoi(keyInput1) && atoi(decrypted_key) < keyInput2){
            value_length = aes_decrypt(encrypted_value, password, decrypted_value, 16);
            decrypted_value[value_length] = '\0';
            printf("Key: %s, Value: %s\n", decrypted_key, decrypted_value);
        }
    }

    fclose(db_file);
}
