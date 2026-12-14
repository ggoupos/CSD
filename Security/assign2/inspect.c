#include "utils.h"
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <dirent.h>
#include <regex.h>
#include <curl/curl.h>

#define MAX_MATCHES 100000
#define MAX_DOMAIN_LEN 2560

extern int files_counter;

void match_domains(const char *data, size_t size);
char* return_domain_names(const char* fullpath);
char* extract_domain(FILE* file, regex_t regex);
char* extract_domain_from_binary(FILE* file, regex_t regex);
void prettify_domain(char* domains, const char* name,const char* path);
size_t write_callback(void *ptr, size_t size, size_t nmemb, void *userdata);
char *remove_Http(char *str);
void regex_domain_retrieve(regex_t regex, char* input, char* found_domains);

struct MemoryStruct {
    char *memory;
    size_t size;
};

void inspect(const char *path){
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
            inspect(fullpath);
        }
            // It is not a directory
        else {
            files_counter++;
            char* domains = return_domain_names(fullpath);
            prettify_domain(domains,entry->d_name,path);
        }

    }
}

char* return_domain_names(const char* fullpath){
    const char *pattern = "(https?://)?[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}";
    regex_t regex;
    regcomp(&regex,pattern, REG_EXTENDED);

    FILE *file = file_open(fullpath);
    char* domains = is_binary(file) ? extract_domain_from_binary(file,regex) : extract_domain(file,regex);

    regfree(&regex);
    fclose(file);

    return domains;
}

char* extract_domain_from_binary(FILE* file, regex_t regex){
    char* input = extract_printable(file);
    char* found_domains = malloc(MAX_MATCHES * MAX_DOMAIN_LEN * sizeof(char));

    regex_domain_retrieve(regex,input,found_domains);

    free(input);
    return found_domains;
}

char* extract_domain(FILE* input, regex_t regex){
    char* found_domains = malloc(MAX_MATCHES * MAX_DOMAIN_LEN * sizeof(char));
    char line[MAX_DOMAIN_LEN];

    while (fgets(line, sizeof(line), input) != NULL) {
        regex_domain_retrieve(regex,line,found_domains);
    }

    return found_domains;
}

void regex_domain_retrieve(regex_t regex, char* input, char* found_domains){
    if(input == NULL) exit(-5);

    regmatch_t matches[MAX_MATCHES];
    int match_count = 0;
    int offset = 0;

    while (regexec(&regex, input + offset, MAX_MATCHES, matches, 0) == 0) {
        for (int i = 0; i < MAX_MATCHES; i++) {
            if (matches[i].rm_so == -1) {
                break;
            }
            match_count++;

            int start = matches[i].rm_so + offset;
            int end = matches[i].rm_eo + offset;
            if(end-start > 5) {
                strncat(found_domains, input + start, end - start);
                strcat(found_domains, "*");
            }

            // Move offset to the end of the last match
            offset += matches[i].rm_eo;
        }
    }
}

void prettify_domain(char* domains,const char* name,const char* path) {
    int domain_count = 0;
    for (int i = 0; i < strlen(domains); i++)
        if (domains[i] == '*') domain_count++;

    int i_index = 0;
    int j_index = 0;
    char pretty_domains[1000][100];
    for (int i = 0; i < strlen(domains); i++) {
        if (domains[i] != '*') {
            pretty_domains[i_index][j_index++] = domains[i];
        } else {
            pretty_domains[i_index++][j_index] = '\0';
            j_index = 0;
        }
    }

    CURL *curl;
    CURLcode res;

    curl = curl_easy_init();
    if (!curl) return;

    struct curl_slist *headers = NULL;
    headers = curl_slist_append(headers, "accept: application/dns-json");
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);

    char** duplicates = (char**) malloc(1000 * sizeof(char*));
    memset(duplicates,0,1000 * sizeof(char*));
    int duplicates_counter = 0;
    int threshold = 0;

    for (int i = 0; i < domain_count; i++) {
        struct MemoryStruct chunk;
        chunk.memory = malloc(1);
        chunk.size = 0;
        char dest_url[10000] = "https://family.cloudflare-dns.com/dns-query?name=";

        if(strstr(pretty_domains[i],".com") || strstr(pretty_domains[i],".gr") || strstr(pretty_domains[i],".org")){
            char *valid_domain = remove_Http(pretty_domains[i]);

            duplicates[duplicates_counter++] = strdup(valid_domain);
            for(int i = 0; i< 1000; i++){
                if(duplicates[i] == NULL) continue; 
                if(strcmp(duplicates[i],valid_domain)) threshold++;
            }

            if(threshold < 2){
                strcat(dest_url,valid_domain);

                curl_easy_setopt(curl, CURLOPT_URL, dest_url);
                curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, write_callback);
                curl_easy_setopt(curl, CURLOPT_WRITEDATA, (void *)&chunk);

                res = curl_easy_perform(curl);

                if (res == CURLE_OK)
                    print_inspect(name,path,valid_domain,chunk.memory);

            }
        }
        free(chunk.memory);
    }

    curl_easy_cleanup(curl);
    curl_slist_free_all(headers);
}

char *remove_Http(char *str) {
    const char prefix[] = "http";
    int value = strncmp(str, prefix, sizeof(prefix)-1);
    if (value != 0) return str;

    str += sizeof(prefix)-1;
    return str[0] == 's' ? str + 4 : str + 3;
}

size_t write_callback(void *ptr, size_t size, size_t nmemb, void *userdata) {
    size_t realsize = size * nmemb;
    struct MemoryStruct *mem = (struct MemoryStruct *)userdata;

    char *ptr_copy = realloc(mem->memory, mem->size + realsize + 1);
    if (ptr_copy == NULL) {
        printf("realloc() failed\n");
        return 0;
    }

    mem->memory = ptr_copy;
    memcpy(&(mem->memory[mem->size]), ptr, realsize);
    mem->size += realsize;
    mem->memory[mem->size] = '\n';
    mem->size++;
    mem->memory[mem->size] = '\0';

    return realsize;
}
























