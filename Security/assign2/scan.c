#include "utils.h"
#include <stdio.h>
#include <string.h>
#include <dirent.h>
#include <stdlib.h>
#include <openssl/evp.h>
#include <openssl/md5.h>
#include <openssl/sha.h>

#define MAX_LINE_SIZE 1024

unsigned char* calculate_hash(const char* path, const char* hash_name);
void signature_check(char *fullpath, char* name, const char *path);
void virus_signature_check(char *fullpath, char* name, const char *path);
void bitcoin_check(char *fullpath, char* name, const char *path);

extern int files_counter;
extern int md5_counter;
extern int sha256_counter;
extern int bitcoin_counter;
extern int virus_counter;

void scan(const char *path){
    DIR *dir;
    struct dirent *entry;

    if (!(dir = opendir(path))) {
        logger("Error", "Directory not found or cannot be opened", (void*)path);
        exit(1);
    }

    while((entry = readdir(dir)) != NULL){
        if (strcmp(entry->d_name, ".") == 0 || strcmp(entry->d_name, "..") == 0) {
            // We must skip "." and ".." directories
            continue;
        }
        // Check if the entry is a directory
        char fullpath[1024];
        snprintf(fullpath, sizeof(fullpath), "%s/%s", path, entry->d_name);

        DIR *subdir = opendir(fullpath);
        if (subdir) {
            // It is a directory, so recursively call signature_scan
            closedir(subdir);
            scan(fullpath);
        }
        // It is not a directory, so check for file hash, virus signature and bitcoin address
        else {
            files_counter++;
            signature_check(fullpath,entry->d_name, path);
            virus_signature_check(fullpath,entry->d_name,path);
            bitcoin_check(fullpath,entry->d_name,path);
        }

    }
}

void signature_check(char *fullpath, char* name, const char *path){
    unsigned char *virus_md5 = "85578cd4404c6d586cd0ae1b36c98aca";
    unsigned char *virus_sha256 = "d56d67f2c43411d966525b3250bfaa1a85db34bf371468df1b6a9882fee78849";

    unsigned char *md5_hash = calculate_hash(fullpath,"md5");
    unsigned char *sha256_hash = calculate_hash(fullpath,"sha256");

    if(!strcmp(md5_hash,virus_md5)){
        print_reported(path,name,"REPORTED_MD5_HASH");
        md5_counter++;
    }
    if(!strcmp(sha256_hash,virus_sha256)){
        print_reported(path,name,"REPORTED_SHA256_HASH");
        sha256_counter++;
    }
    free(md5_hash);
    free(sha256_hash);
}
unsigned char* calculate_hash(const char* path, const char* hash_name){
    unsigned char line[MAX_LINE_SIZE];
    int hash_digest_length;
    int bytes;
    EVP_MD_CTX * mdctx;

    FILE *file = file_open(path);

    mdctx = EVP_MD_CTX_new();
    if(!strcmp(hash_name,"sha256")){
        hash_digest_length = SHA256_DIGEST_LENGTH;
        EVP_DigestInit(mdctx, EVP_sha256());
    }
    else if(!strcmp(hash_name,"md5")){
        hash_digest_length = MD5_DIGEST_LENGTH;
        EVP_DigestInit(mdctx, EVP_md5());
    }
    else{
        logger("Error","MD5 and SHA256 are the only supported hashes. Exiting...", NULL);
        fclose(file);
        exit(-1);
    }

    while ((bytes = fread(line, 1, sizeof(line), file)) != 0) {
        EVP_DigestUpdate(mdctx, line, bytes);
    }
    unsigned char hash[hash_digest_length];
    EVP_DigestFinal_ex(mdctx, hash, NULL);
    EVP_MD_CTX_free(mdctx);

    fclose(file);

    unsigned char *hash_string = (unsigned char*)malloc(hash_digest_length * 2 + 1);
    if (!hash_string) {
        logger("Error", "Cannot allocate memory for string: hash_string",NULL);
        exit(3);
    }

    for (int i = 0; i < hash_digest_length; i++) {
        snprintf(hash_string + i * 2, 3, "%02x", hash[i]);
    }
    hash_string[hash_digest_length * 2] = '\0';

    return hash_string;
}

void bitcoin_match_check(char* haystack, char* bitcoin, char* name, const char* path){
    if(strstr(haystack,bitcoin) != NULL){
        print_reported(path,name,"REPORTED_BITCOIN_WALLET");
        bitcoin_counter++;
    }
}
void bitcoin_check(char *fullpath, char* name, const char *path){
    char *bitcoin = "bc1qa5wkgaew2dkv56kfvj49j0av5nml45x9ek9hz6";

    FILE *file = file_open(fullpath);

    if (is_binary(file)){
        char *printable = extract_printable(file);
        bitcoin_match_check(printable, bitcoin, name, path);
       // free(printable);
    } else {
        char line[MAX_LINE_SIZE];
        while (fgets(line, sizeof(line), file)) {
            bitcoin_match_check(line, bitcoin, name, path);
        }
    }
    fclose(file);
}

void virus_signature_check(char *fullpath, char* name, const char *path){
    const unsigned char virus_bytes[] = {
            0x98, 0x1d, 0x00, 0x00,
            0xec, 0x33, 0xff, 0xff,
            0xfb, 0x06, 0x00, 0x00,
            0x00, 0x46, 0x0e, 0x10
    };
    const int virus_bytes_length = sizeof(virus_bytes);

    FILE *file = file_open(fullpath);

    int match_count = 0;
    int current_byte;

    while((current_byte = fgetc(file)) != EOF){
        if (current_byte != virus_bytes[match_count]) {
            match_count = 0;
            continue;
        }

        match_count++;
        if(match_count == virus_bytes_length){
            print_reported(path,name,"REPORTED_VIRUS");
            virus_counter++;
            break;
        }
    }
    fclose(file);

}


