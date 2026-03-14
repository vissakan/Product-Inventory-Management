package com.inventory.app.repository;

import com.inventory.app.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query(value = "SELECT p FROM Product p JOIN FETCH p.createdBy WHERE p.category = :category",
           countQuery = "SELECT COUNT(p) FROM Product p WHERE p.category = :category")
    Page<Product> findByCategory(@Param("category") String category, Pageable pageable);

    @Query(value = "SELECT p FROM Product p JOIN FETCH p.createdBy WHERE " +
                   "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                   "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                   "LOWER(p.category) LIKE LOWER(CONCAT('%', :keyword, '%'))",
           countQuery = "SELECT COUNT(p) FROM Product p WHERE " +
                        "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(p.category) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Product> searchProducts(@Param("keyword") String keyword, Pageable pageable);

    @Query(value = "SELECT p FROM Product p JOIN FETCH p.createdBy",
           countQuery = "SELECT COUNT(p) FROM Product p")
    Page<Product> findAllWithCreatedBy(Pageable pageable);

    @Query("SELECT p FROM Product p JOIN FETCH p.createdBy WHERE p.id = :id")
    Optional<Product> findByIdWithCreatedBy(@Param("id") Long id);
}
