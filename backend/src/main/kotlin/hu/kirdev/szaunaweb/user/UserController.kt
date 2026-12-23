package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.config.AuthSubPrincipal
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.Parameter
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


    @Operation(summary = "Get own user profile")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "401",
                description = "AuthSub missing.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            ),
            ApiResponse(
                responseCode = "404",
                description = "User not found.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )

        ]
    )
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @GetMapping("/profile")
    fun userProfile(
        @Parameter(hidden = true)
        @AuthSubPrincipal
        authSub: String?
    ): UserProfileDto {
        return userService.getUserProfile(authSub);
    }

    @Operation(summary = "Edit user profile custom details (only reminders)")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "401",
                description = "AuthSub missing.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            ),
            ApiResponse(
                responseCode = "404",
                description = "User not found.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )

        ]
    )
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @PatchMapping("/profile")
    fun updateProfile(
        @Parameter(hidden = true)
        @AuthSubPrincipal
        authSub: String?,

        @Valid
        @RequestBody
        dto: UpdateUserProfileDto
    ): UserProfileDto {
        return userService.editUserProfile(authSub, dto);
    }

    @Operation(summary = "Load users profile for admins")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "401",
                description = "AuthSub missing.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )
        ]
    )
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAnyRole('ADMIN')")
    @GetMapping("/profiles")
    fun profiles(
        @Parameter(description = "Name or email to filter the hits", example = "Bob")
        @RequestParam(required = false)
        search: String?,

        @Parameter(description = "Role for the filtered users", example = "USER")
        @RequestParam(required = false)
        role: UserRole?,

        @Parameter(description = "Ban status for the filtered users", example = "true")
        @RequestParam(required = false)
        banned: Boolean?,

        @ParameterObject
        @PageableDefault(size = 10, sort = ["displayName"], direction = Sort.Direction.ASC)
        pageable: Pageable,

        @Parameter(hidden = true)
        @AuthSubPrincipal
        authSub: String?

    ): Page<UserProfileDto> {
        return userService.getUsers(search, role, banned, pageable, authSub)
    }

    @Operation(summary = "Ban user by public id")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "401",
                description = "AuthSub missing, or do not have permission to ban",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            ),
            ApiResponse(
                responseCode = "404",
                description = "User or bannedBy user not found.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )
        ]
    )
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PatchMapping("/profiles/{publicId}/ban")
    fun banUser(
        @Parameter(description = "User's public id")
        @PathVariable
        publicId: UUID,

        @Valid
        @RequestBody
        dto: BanUserDto,

        @Parameter(hidden = true)
        @AuthSubPrincipal
        authSub: String?
    ): UserProfileDto {
        return userService.banUser(authSub, dto, publicId)
    }

    @Operation(summary = "Unban user by public id")
    @ApiResponses(
        value = [
            ApiResponse(
                responseCode = "200",
                description = "OK",
                content = [Content(schema = Schema(implementation = MeResponse::class))]
            ),
            ApiResponse(
                responseCode = "401",
                description = "AuthSub missing, or do not have permission to ban",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            ),
            ApiResponse(
                responseCode = "404",
                description = "User or bannedBy user not found.",
                content = [Content(schema = Schema(implementation = ProblemDetail::class))]
            )
        ]
    )
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAnyRole('ADMIN')")
    @DeleteMapping("/profiles/{publicId}/ban")
    fun unbanUser(
        @Parameter(description = "User's public id")
        @PathVariable
        publicId: UUID,

        @Parameter(hidden = true)
        @AuthSubPrincipal
        authSub: String?
    ): UserProfileDto {
        return userService.unbanUser(publicId, authSub)
    }

}