package com.library.mapper;

import com.library.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface UserMapper {

    User findByEmail(@Param("email") String email);

    User findByEmailAndRole(@Param("email") String email, @Param("role") String role);

    User findById(@Param("id") Integer id);

    List<User> findAll();

    List<User> findByRole(@Param("role") String role);

    int insert(User user);

    int update(User user);

    int deleteById(@Param("id") Integer id);
}

