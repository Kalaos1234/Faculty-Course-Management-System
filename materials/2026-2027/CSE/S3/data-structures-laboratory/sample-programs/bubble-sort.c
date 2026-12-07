/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>

void bubble_sort(int a[], int n) {
    for (int pass = 0; pass < n - 1; pass++) {
        int swapped = 0;
        for (int i = 0; i < n - 1 - pass; i++) {
            if (a[i] > a[i + 1]) {
                int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break;   /* already sorted */
    }
}

int main(void) {
    int a[] = {64, 25, 12, 22, 11};
    int n = sizeof a / sizeof a[0];
    bubble_sort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
