package com.example.bookstore.controller;

import com.example.bookstore.model.Book;
import com.example.bookstore.repository.BookRepository;
import com.example.bookstore.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/cart-api")
public class CartApiController {

    private final BookRepository bookRepository;
    private final OrderService orderService;

    public CartApiController(BookRepository bookRepository, OrderService orderService) {
        this.bookRepository = bookRepository;
        this.orderService = orderService;
    }

    @GetMapping("/books")
    public ResponseEntity<List<Book>> booksForCart() {
        return ResponseEntity.ok(bookRepository.findAll());
    }
}