package com.example.bookstore.service;

import com.example.bookstore.model.Book;
import com.example.bookstore.model.CartItem;
import com.example.bookstore.repository.BookRepository;
import com.example.bookstore.repository.CartItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    private final CartItemRepository cartRepo;
    private final BookRepository bookRepo;

    public CartService(CartItemRepository cartRepo, BookRepository bookRepo) {
        this.cartRepo = cartRepo;
        this.bookRepo = bookRepo;
    }

    public List<CartItem> getCartForUser(String email) {
        return cartRepo.findByUserEmail(email);
    }

    @Transactional
    public CartItem addOrUpdateItem(String email, Long bookId, int quantity) {
        List<CartItem> items = cartRepo.findByUserEmail(email);
        Optional<CartItem> existing = items.stream().filter(i -> i.getBook().getId().equals(bookId)).findFirst();
        if (existing.isPresent()) {
            CartItem item = existing.get();
            item.setQuantity(item.getQuantity() + quantity);
            return cartRepo.save(item);
        } else {
            Book book = bookRepo.findById(bookId).orElseThrow(() -> new IllegalArgumentException("Invalid book id"));
            CartItem item = new CartItem(email, book, quantity);
            return cartRepo.save(item);
        }
    }

    @Transactional
    public CartItem updateQuantity(String email, Long cartItemId, int quantity) {
        CartItem item = cartRepo.findById(cartItemId).orElseThrow(() -> new IllegalArgumentException("Invalid cart item id"));
        if (!item.getUserEmail().equalsIgnoreCase(email)) throw new IllegalArgumentException("Not your cart item");
        item.setQuantity(quantity);
        return cartRepo.save(item);
    }

    @Transactional
    public void removeItem(String email, Long cartItemId) {
        CartItem item = cartRepo.findById(cartItemId).orElseThrow(() -> new IllegalArgumentException("Invalid cart item id"));
        if (!item.getUserEmail().equalsIgnoreCase(email)) throw new IllegalArgumentException("Not your cart item");
        cartRepo.deleteById(cartItemId);
    }

    @Transactional
    public void clearCart(String email) {
        cartRepo.deleteByUserEmail(email);
    }
}