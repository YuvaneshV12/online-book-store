package com.example.bookstore.controller;

import com.example.bookstore.model.CartItem;
import com.example.bookstore.model.Order;
import com.example.bookstore.model.OrderItem;
import com.example.bookstore.service.CartService;
import com.example.bookstore.service.OrderService;
import com.example.bookstore.repository.CartItemRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final OrderService orderService;
    private final CartItemRepository cartItemRepository;

    public CartController(CartService cartService, OrderService orderService, CartItemRepository cartItemRepository) {
        this.cartService = cartService;
        this.orderService = orderService;
        this.cartItemRepository = cartItemRepository;
    }

    @GetMapping
    public ResponseEntity<?> getCart(Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body("Not authenticated");
        String email = authentication.getName();
        List<CartItem> items = cartService.getCartForUser(email);
        return ResponseEntity.ok(items);
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody AddCartRequest req, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body("Not authenticated");
        String email = authentication.getName();
        CartItem ci = cartService.addOrUpdateItem(email, req.bookId, req.quantity);
        return ResponseEntity.ok(ci);
    }

    @PutMapping("/update")
    public ResponseEntity<?> update(@RequestBody UpdateRequest req, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body("Not authenticated");
        String email = authentication.getName();
        CartItem updated = cartService.updateQuantity(email, req.cartItemId, req.quantity);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/remove/{id}")
    public ResponseEntity<?> remove(@PathVariable Long id, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body("Not authenticated");
        String email = authentication.getName();
        cartService.removeItem(email, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body("Not authenticated");
        String email = authentication.getName();

        List<CartItem> items = cartService.getCartForUser(email);
        if (items == null || items.isEmpty()) return ResponseEntity.badRequest().body("Cart empty");

        Order order = new Order();
        order.setCustomerEmail(email);

        List<OrderItem> orderItems = items.stream()
                .map(ci -> new OrderItem(ci.getBook(), ci.getQuantity(), ci.getBook().getPrice() * ci.getQuantity()))
                .collect(Collectors.toList());

        double total = orderItems.stream().mapToDouble(OrderItem::getPrice).sum();
        order.setItems(orderItems);
        order.setTotalAmount(total);

        Order saved = orderService.save(order);

        cartService.clearCart(email);

        return ResponseEntity.ok(saved);
    }

    public static class AddCartRequest { public Long bookId; public int quantity; }
    public static class UpdateRequest { public Long cartItemId; public int quantity; }
}