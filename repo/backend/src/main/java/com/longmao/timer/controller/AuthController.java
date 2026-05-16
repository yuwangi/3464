package com.longmao.timer.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.longmao.timer.entity.SysUser;
import com.longmao.timer.mapper.SysUserMapper;
import com.longmao.timer.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private SysUserMapper sysUserMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        SysUser user = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username));

        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            String token = jwtUtils.generateToken(username);
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("username", username);
            response.put("role", user.getRole());
            return ResponseEntity.ok(response);
        }
        
        // 为演示方便，如果管理员账号不存在，允许使用 admin/admin123 并自动创建
        if (user == null && "admin".equals(username) && "admin123".equals(password)) {
            SysUser admin = new SysUser();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("ADMIN");
            admin.setCreateTime(LocalDateTime.now());
            sysUserMapper.insert(admin);
            
            String token = jwtUtils.generateToken(username);
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("username", username);
            response.put("role", "ADMIN");
            return ResponseEntity.ok(response);
        }

        Map<String, String> error = new HashMap<>();
        error.put("message", "用户名或密码错误");
        return ResponseEntity.status(401).body(error);
    }

    @PostMapping("/mini-login")
    public ResponseEntity<?> miniLogin(@RequestBody Map<String, String> request) {
        String name = request.get("name");
        String password = request.get("password");
        
        if (name == null || name.trim().isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "姓名不能为空");
            return ResponseEntity.badRequest().body(error);
        }
        if (password == null || password.trim().isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "密码不能为空");
            return ResponseEntity.badRequest().body(error);
        }

        SysUser user = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, name));

        if (user == null) {
            user = new SysUser();
            user.setUsername(name);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole("USER");
            user.setCreateTime(LocalDateTime.now());
            sysUserMapper.insert(user);
        } else {
            if (!passwordEncoder.matches(password, user.getPassword())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "密码不正确");
                return ResponseEntity.status(401).body(error);
            }
        }

        String token = jwtUtils.generateToken(name);
        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("username", name);
        response.put("role", "USER");
        response.put("userId", user.getId());
        return ResponseEntity.ok(response);
    }
}
