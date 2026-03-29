package com.ajhai.controller;

import com.ajhai.dto.JobRequestDto;
import com.ajhai.dto.JobResponseDto;
import com.ajhai.service.TinyFishService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin(origins = "*") // Allow frontend access
public class JobAgentController {

    private final TinyFishService tinyFishService;

    public JobAgentController(TinyFishService tinyFishService) {
        this.tinyFishService = tinyFishService;
    }

    @PostMapping("/run-agent")
    public List<JobResponseDto> runAgent(@RequestBody JobRequestDto request) {
        if (request.getRole() == null || request.getRole().trim().isEmpty()) {
            throw new IllegalArgumentException("Role must be provided");
        }
        return tinyFishService.runAgent(request.getRole());
    }
}
