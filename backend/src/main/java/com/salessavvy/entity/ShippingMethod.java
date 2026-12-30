package com.salessavvy.entity;

import java.math.BigDecimal;

public enum ShippingMethod {
    STANDARD("Standard Shipping (5-7 business days)", new BigDecimal("5.99")),
    EXPRESS("Express Shipping (2-3 business days)", new BigDecimal("14.99")),
    NEXT_DAY("Next-Day Priority Delivery", new BigDecimal("24.99"));

    private final String label;
    private final BigDecimal cost;

    ShippingMethod(String label, BigDecimal cost) {
        this.label = label;
        this.cost = cost;
    }

    public String getLabel() { return label; }
    public BigDecimal getCost() { return cost; }
}
