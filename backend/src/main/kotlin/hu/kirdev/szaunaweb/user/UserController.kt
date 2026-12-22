package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.config.AuthSubPrincipal
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.media.Content
import io.swagger.v3.oas.annotations.media.Schema
import io.swagger.v3.oas.annotations.responses.ApiResponse
import io.swagger.v3.oas.annotations.responses.ApiResponses
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springdoc.core.annotations.ParameterObject
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping("/api/v1/user")
class UserController(
    private val userService: UserService
) {

    @Operation(summary = "Get authenticated user details")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "400",
                description = "Missing jwt token cookie or unable to resolve token claims.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )

        ]
    )
    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @ResponseStatus(HttpStatus.OK)
    @GetMapping("/me")
    fun me(request: HttpServletRequest): MeResponse {
        return userService.me(request);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @GetMapping("/profile")
    fun userProfile(
        @AuthSubPrincipal
        authSub: String?
    ): UserProfileDto {
        return userService.getUserProfile(authSub);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @PatchMapping("/profile")
    fun updateProfile(
        @AuthSubPrincipal
        authSub: String?,
        @Valid
        @RequestBody
        dto: UpdateUserProfileDto
    ): UserProfileDto {
        return userService.editUserProfile(authSub, dto);
    }

    @PreAuthorize("hasAnyRole('ADMIN')")
    @GetMapping("/profiles")
    fun profiles(
        @RequestParam(required = false)
        search: String?,

        @RequestParam(required = false)
        role: UserRole?,

        @RequestParam(required = false)
        banned: Boolean?,

        @ParameterObject
        @PageableDefault(size = 10, sort = ["displayName"], direction = Sort.Direction.ASC)
        pageable: Pageable,

        @AuthSubPrincipal
        authSub: String?

    ): Page<UserProfileDto> {
        return userService.getUsers(search, role, banned, pageable, authSub)
    }

    @PreAuthorize("hasAnyRole('ADMIN')")
    @PatchMapping("/profiles/{publicId}/ban")
    fun banUser(
        @PathVariable publicId: UUID,
        @RequestBody dto: BanUserDto,
        @AuthSubPrincipal
        authSub: String?
    ):UserProfileDto {
        return userService.banUser(authSub, dto, publicId)
    }

    @PreAuthorize("hasAnyRole('ADMIN')")
    @DeleteMapping("/profiles/{publicId}/ban")
    fun unbanUser(
        @PathVariable publicId: UUID,
    ):UserProfileDto {
        return userService.unbanUser(publicId)
    }

}