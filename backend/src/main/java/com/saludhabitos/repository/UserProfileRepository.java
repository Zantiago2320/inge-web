package com.saludhabitos.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.saludhabitos.domain.UserProfile;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {}
