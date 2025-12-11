package com.example.bookstore.controller;

import com.example.bookstore.model.Book;
import com.example.bookstore.service.BookService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@Controller
public class HomeController {
    private final BookService bookService;

    public HomeController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping("/")
    public String home(Model model, @RequestParam(required = false) String q) {
        List<Book> books = (q != null && !q.isEmpty()) ? bookService.searchByTitle(q) : bookService.findAll();
        model.addAttribute("books", books);
        model.addAttribute("searchQuery", q);
        return "index";
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    @GetMapping("/signup")
    public String signupPage() {
        return "signup";
    }

    @GetMapping("/admin")
    public String adminPage() {
        return "admin";
    }

    @GetMapping("/dashboard")
    public String userDashboard() {
        return "dashboard";
    }

    @GetMapping("/cart")
    public String cartPage() {
        return "cart";
    }
}
