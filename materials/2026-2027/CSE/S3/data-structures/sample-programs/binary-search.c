/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>

/* Returns the index of key in a sorted array, or -1 if absent. */
int binary_search(const int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main(void) {
    int a[] = {2, 5, 8, 12, 16, 23, 38};
    int n = sizeof a / sizeof a[0];
    printf("Index of 23: %d\n", binary_search(a, n, 23));
    printf("Index of 7: %d\n", binary_search(a, n, 7));
    return 0;
}
