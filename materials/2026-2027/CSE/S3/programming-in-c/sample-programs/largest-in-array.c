/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>

int main(void) {
    int a[] = {14, 7, 29, 3, 18};
    int n = sizeof a / sizeof a[0];
    int max = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] > max) max = a[i];
    printf("Largest = %d\n", max);
    return 0;
}
