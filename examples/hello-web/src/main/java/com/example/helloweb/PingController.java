package com.example.helloweb;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 最小健康检查接口。
 */
@RestController
@RequestMapping("/api/ping")
public class PingController {

    /**
     * @return 简单负载，由 web 模块统一包装响应
     */
    @GetMapping
    public Map<String, String> ping() {
        return Map.of("pong", "ok");
    }
}
