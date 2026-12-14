
package com.sai.inventory.controller;

import com.sai.inventory.domain.common.request.OrgIdRequest;
import com.sai.inventory.domain.dashboard.request.GetFNSCategoryReq;
import com.sai.inventory.domain.dashboard.request.IssueNoteDataReq;
import com.sai.inventory.domain.dashboard.request.PurchasingSummaryReq;
import com.sai.inventory.entity.OrganizationMaster;
import com.sai.inventory.entity.UsersMaster;
import com.sai.inventory.exception.ValidationException;
import com.sai.inventory.repository.OrganizationMasterRepository;
import com.sai.inventory.repository.UserMasterRepository;
import com.sai.inventory.service.DashboardService;
import com.sai.inventory.util.ErrorResponseConstant;
import com.sai.inventory.util.ResponseBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class DashboardController {

    private static final String HEADQUARTERS_USER_TYPE = "01";

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private UserMasterRepository userMasterRepository;

    @Autowired
    private OrganizationMasterRepository organizationMasterRepository;

    private Long resolveAuthorizedOrgId(String username, Long requestedOrgId) {

        UsersMaster user = userMasterRepository.findByUserCd(username)
                .orElseThrow(() -> new ValidationException(
                        ErrorResponseConstant.INVALID_USER_ID,
                        ErrorResponseConstant.INVALID_USER_MSG));

        if (!"A".equalsIgnoreCase(user.getStatus())) {
            throw new ValidationException(
                    ErrorResponseConstant.INACTIVE_USER,
                    ErrorResponseConstant.INACTIVE_USER_MSG);
        }

        if (HEADQUARTERS_USER_TYPE.equalsIgnoreCase(user.getUserType())) {

            // Headquarters may request all organizations with null.
            if (requestedOrgId == null) {
                return null;
            }

            if (requestedOrgId <= 0) {
                throw new ValidationException(
                        ErrorResponseConstant.INVALID_PROCESS_ORG_ID,
                        ErrorResponseConstant.INVALID_PROCESS_ORG_ID_MSG);
            }

            OrganizationMaster organization = organizationMasterRepository
                    .findById(requestedOrgId)
                    .orElseThrow(() -> new ValidationException(
                            ErrorResponseConstant.INVALID_PROCESS_ORG_ID,
                            ErrorResponseConstant.INVALID_PROCESS_ORG_ID_MSG));

            if (!"A".equalsIgnoreCase(organization.getStatus())) {
                throw new ValidationException(
                        ErrorResponseConstant.INVALID_PROCESS_ORG_ID,
                        ErrorResponseConstant.INVALID_PROCESS_ORG_ID_MSG);
            }

            return requestedOrgId;
        }

        // All other users are restricted to their database-assigned organization.
        Long userOrgId = user.getOrganizationId();

        if (userOrgId == null || userOrgId <= 0) {
            throw new ValidationException(
                    ErrorResponseConstant.INVALID_PROCESS_ORG_ID,
                    ErrorResponseConstant.INVALID_PROCESS_ORG_ID_MSG);
        }

        return userOrgId;
    }

    @PostMapping("/getFNSCategory")
    public ResponseEntity getFNSCategory(
            Authentication authentication,
            @RequestBody GetFNSCategoryReq req) {

        req.setOrgId(resolveAuthorizedOrgId(
                authentication.getName(), req.getOrgId()));

        return ResponseBuilder.getSuccessResponse(
                dashboardService.getFNSCategory(req));
    }

    @PostMapping("/getDashboardIssueNoteData")
    public ResponseEntity getIssueNoteData(
            Authentication authentication,
            @RequestBody IssueNoteDataReq req) {

        req.setOrgId(resolveAuthorizedOrgId(
                authentication.getName(), req.getOrgId()));

        return ResponseBuilder.getSuccessResponse(
                dashboardService.getDashboardIssueNoteData(req));
    }

    @PostMapping("/getTotalValueOfAllItem")
    public ResponseEntity getTotalValueOfAllItem(
            Authentication authentication,
            @RequestBody OrgIdRequest req) {

        req.setOrgId(resolveAuthorizedOrgId(
                authentication.getName(), req.getOrgId()));

        return ResponseBuilder.getSuccessResponse(
                dashboardService.getTotalValueOfAllItem(req));
    }

    @PostMapping("/getPurchaseSummary")
    public ResponseEntity getPurchaseSummary(
            Authentication authentication,
            @RequestBody PurchasingSummaryReq req) {

        req.setOrgId(resolveAuthorizedOrgId(
                authentication.getName(), req.getOrgId()));

        return ResponseBuilder.getSuccessResponse(
                dashboardService.getPurchaseSummary(req));
    }
}
