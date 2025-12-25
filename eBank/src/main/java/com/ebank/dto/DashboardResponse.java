package com.ebank.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class DashboardResponse {
    private CompteInfo compteActuel;
    private List<CompteInfo> tousLesComptes;
    private List<OperationInfo> dernieresOperations;
    private PaginationInfo pagination;
    
    // Informations du client
    private String clientPrenom;
    private String clientNom;
    private String clientEmail;

    @Data
    public static class CompteInfo {
        private Long id;
        private String rib;
        private BigDecimal solde; // Changé de Double à BigDecimal
        private String statut;

        public CompteInfo(Long id, String rib, BigDecimal solde, String statut) {
            this.id = id;
            this.rib = rib;
            this.solde = solde;
            this.statut = statut;
        }
    }

    @Data
    public static class OperationInfo {
        private Long id;
        private String intitule;
        private String type;
        private BigDecimal montant; // Changé de Double à BigDecimal
        private String dateOperation;
        private BigDecimal soldeApres; // Changé de Double à BigDecimal

        public OperationInfo(Long id, String intitule, String type, BigDecimal montant, 
                           String dateOperation, BigDecimal soldeApres) {
            this.id = id;
            this.intitule = intitule;
            this.type = type;
            this.montant = montant;
            this.dateOperation = dateOperation;
            this.soldeApres = soldeApres;
        }
    }

    @Data
    public static class PaginationInfo {
        private int currentPage;
        private int totalPages;
        private long totalElements;
        private int pageSize;

        public PaginationInfo(int currentPage, int totalPages, long totalElements, int pageSize) {
            this.currentPage = currentPage;
            this.totalPages = totalPages;
            this.totalElements = totalElements;
            this.pageSize = pageSize;
        }
    }
}