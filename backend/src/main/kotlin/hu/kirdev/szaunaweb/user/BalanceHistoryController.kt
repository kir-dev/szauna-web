package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.config.AuthSubPrincipal
import jakarta.validation.Valid
import org.springdoc.core.annotations.ParameterObject
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.time.Instant
import java.util.UUID

@RestController
@RequestMapping("/api/v1/balance-history")
class BalanceHistoryController(
    private val balanceHistoryService: BalanceHistoryService
) {

    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA_MASTER', 'TRAINEE', 'USER')")
    @GetMapping("/me")
    fun me(
        @AuthSubPrincipal
        authSub: String?,
        @ParameterObject
        @PageableDefault(size = 10, sort = ["createdAt"], direction = Sort.Direction.DESC)
        pageable: Pageable,

        @RequestParam(required = false)
        type: BalanceChangeType?,

        @RequestParam(required = false)
        from: Instant?,

        @RequestParam(required = false)
        to: Instant?
    ): Page<BalanceHistoryResponse> {
        return balanceHistoryService.myBalance(authSub, pageable, type, from, to)
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA', 'TRAINEE')")
    @GetMapping
    fun history(
        @AuthSubPrincipal
        authSub: String?,
        @ParameterObject
        @PageableDefault(size = 10, sort = ["createdAt"], direction = Sort.Direction.DESC)
        pageable: Pageable,

        @RequestParam(required = false)
        type: BalanceChangeType?,

        @RequestParam(required = false)
        from: Instant?,

        @RequestParam(required = false)
        to: Instant?,

        @RequestParam(required = false)
        userId: UUID?
    ): Page<BalanceHistoryResponse> {
        return balanceHistoryService.balanceHistoryForAdmins(authSub, pageable, type, from, to, userId)
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'SAUNA')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun changeBalance(
        @AuthSubPrincipal
        authSub: String?,

        @Valid
        @RequestBody
        dto: BalanceChangeRequest
    ): BalanceHistoryResponse {
        return balanceHistoryService.changeBalance(authSub, dto)
    }

}