package com.example.bookstore.controller;

import com.example.bookstore.model.Order;
import com.example.bookstore.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class OrderApiController {

    private final OrderService orderService;

    public OrderApiController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/orders")
    public ResponseEntity<?> getMyOrders(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body("Not authenticated");
        }

        String email = authentication.getName();

        try {
            List<Order> all = orderService.findAll();
            List<Order> mine = all.stream()
                    .filter(o -> email.equalsIgnoreCase(o.getCustomerEmail()))
                    .collect(Collectors.toList());
            return ResponseEntity.ok(mine);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Server error while fetching orders");
        }
    }
}