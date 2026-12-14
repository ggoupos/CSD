char* one_time_pad_encr(char* plaintext, int length, unsigned char* key);
char* one_time_pad_decr(char* ciphertext, int length, unsigned char* key);

char* affine_decr(char* ciphertext, int length);
char* affine_encr(char* plaintext, int length);

char* trithemius_encr(char* plaintext, int length);
char* trithemius_decr(char* ciphertext, int length);

char* scytale_encr(char* plaintext, int length, int turns);
char* scytale_decr(char* ciphertext, int length, int turns);

char* rail_fence_encr(char* plaintext, int length, int rails);
char* rail_fence_decr(char* ciphertext, int length, int rails);

void generate_key_iv(const char *password, unsigned char *key, unsigned char *iv);
int aes_decrypt(unsigned char *ciphertext, const char *password, char *output, int ciphertext_length);
int aes_encrypt(const char *input, const char *password, char *output);
void add_to_database(const char *filename, const char *key, const char *value, const char *password);
void read_database(const char *filename, const char *password, const char* keyInput);
void read_range_database(const char *filename, const char *password, const char* keyInput1, const char* keyInput2);


