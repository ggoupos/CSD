#include "utils.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <time.h>

void slice(int key){
    srand(time(NULL));
    int a = rand() % 100 + 1;
    int b = rand() % 100 + 1;
    int function;
    printf("F(x) = %dx^2 + %d*x + %d\n",a,b,key);
    for(int x = 1; x<10;x++){
        function = a*(x*x) + b*x + key;
        printf("(%d,%d)\n", x , function);
    }
}