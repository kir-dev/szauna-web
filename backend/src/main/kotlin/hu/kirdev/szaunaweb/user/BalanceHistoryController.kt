package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.config.AuthSubPrincipal
import org.springdoc.core.annotations.ParameterObject
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.time.Instant

@RestController
@RequestMapping("/api/v1/balance-history")
class BalanceHistoryController (
    private val balanceHistoryService: BalanceHistoryService
){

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

}