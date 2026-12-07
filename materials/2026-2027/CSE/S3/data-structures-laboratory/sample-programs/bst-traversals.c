/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>
#include <stdlib.h>

struct Node { int key; struct Node *left, *right; };

struct Node *insert(struct Node *root, int key) {
    if (root == NULL) {
        struct Node *n = malloc(sizeof *n);
        if (n == NULL) exit(1);
        n->key = key; n->left = n->right = NULL;
        return n;
    }
    if (key < root->key) root->left = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);
    return root;
}

void inorder(const struct Node *r)   { if (r) { inorder(r->left);  printf("%d ", r->key); inorder(r->right); } }
void preorder(const struct Node *r)  { if (r) { printf("%d ", r->key); preorder(r->left); preorder(r->right); } }
void postorder(const struct Node *r) { if (r) { postorder(r->left); postorder(r->right); printf("%d ", r->key); } }

void destroy(struct Node *r) { if (r) { destroy(r->left); destroy(r->right); free(r); } }

int main(void) {
    int keys[] = {50, 30, 70, 20, 40, 60, 80};
    struct Node *root = NULL;
    for (int i = 0; i < 7; i++) root = insert(root, keys[i]);
    printf("Inorder:   "); inorder(root);   printf("\n");
    printf("Preorder:  "); preorder(root);  printf("\n");
    printf("Postorder: "); postorder(root); printf("\n");
    destroy(root);
    return 0;
}
