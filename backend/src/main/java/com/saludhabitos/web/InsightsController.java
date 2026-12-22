package com.saludhabitos.web;

import java.security.Principal;
import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.saludhabitos.service.InsightsService;

@RestController
@RequestMapping("/api")
public class InsightsController {
    private final InsightsService insights;

    public InsightsController(InsightsService insights) { this.insights = insights; }

    @GetMapping("/suggestions")
    public InsightsService.Suggestions suggestions(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Principal principal) {
        return insights.suggestions(principal.getName(), date);
    }

    @GetMapping("/summary")
    public InsightsService.Summary summary(@RequestParam(defaultValue = "WEEK") String period, Principal principal) {
        return insights.summary(principal.getName(), period);
    }
}
