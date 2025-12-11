package com.example.bookstore.model;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class OrderItem {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne private Book book;

    private int quantity;

    private double price;

    public OrderItem(){}

    public OrderItem(Book book,int q,double p){

        this.book=book;this.quantity=q;this.price=p;
    }

    public Long getId() {

        return id;
    }

    public void setId(Long id){

        this.id=id;
    }

    public Book getBook(){

        return book;
    }

    public void setBook(Book b){

        this.book=b;
    }

    public int getQuantity(){

        return quantity;
    }

    public void setQuantity(int q){

        this.quantity=q;
    }

    public double getPrice(){

        return price;
    }

    public void setPrice(double p){

        this.price=p;
    }
}
