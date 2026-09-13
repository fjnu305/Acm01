package org.fjnu305.acm01.module.user.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.fjnu305.acm01.common.result.Result;
import org.fjnu305.acm01.security.LoginUser;
import org.fjnu305.acm01.module.user.dto.UpdateProfileRequest;
import org.fjnu305.acm01.module.user.dto.UserInfoVO;
import org.fjnu305.acm01.module.user.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public Result<UserInfoVO> me(@AuthenticationPrincipal LoginUser loginUser) {
        return Result.success(userService.getUserInfo(loginUser.getUserId()));
    }

    @PutMapping("/profile")
    public Result<UserInfoVO> updateProfile(
            @AuthenticationPrincipal LoginUser loginUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        return Result.success(userService.updateProfile(loginUser.getUserId(), request));
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<UserInfoVO> uploadAvatar(
            @AuthenticationPrincipal LoginUser loginUser,
            @RequestPart("file") MultipartFile file) {
        return Result.success(userService.uploadAvatar(loginUser.getUserId(), file));
    }
}
