/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>

unsigned long factorial(unsigned int n) {
    if (n <= 1) return 1;          /* base case */
    return n * factorial(n - 1);   /* recursive case */
}

int main(void) {
    for (unsigned int i = 0; i <= 10; i++)
        printf("%u! = %lu\n", i, factorial(i));
    return 0;
}
