package org.fjnu305.acm01.common.access;

/**
 * Feature module port. Register one bean per content type.
 */
public interface ContentVisibilitySource {

    String type();

    ContentVisibilitySnapshot load(Long refId);
}
